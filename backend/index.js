require('dotenv').config();
const express = require('express');
const cors = require('cors');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const { oracledb, initPool } = require('./db');

const app = express();

app.use(cors({
  origin: ['http://127.0.0.1:5500', 'http://localhost:5500', 'http://127.0.0.1:5501', 'http://localhost:5501'],
  credentials: true,
}));
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax' },
}));

// Oracle mengembalikan nama kolom HURUF BESAR, frontend butuh huruf kecil
function lower(rows) {
  return rows.map(r => Object.fromEntries(
    Object.entries(r).map(([k, v]) => [k.toLowerCase(), v])
  ));
}

// Error dengan kode HTTP, untuk aturan bisnis (login, bid, dst.)
class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Pelindung endpoint: hanya user yang sudah login
function requireLogin(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ message: 'Silakan masuk terlebih dahulu.' });
  }
  next();
}

app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));

app.get('/db-test', async (req, res) => {
  let conn;
  try {
    conn = await oracledb.getPool().getConnection();
    const result = await conn.execute('SELECT USER FROM DUAL');
    res.status(200).json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal query ke Oracle' });
  } finally {
    if (conn) await conn.close();
  }
});

// ---------- AUTH ----------

app.post('/api/auth/register', async (req, res) => {
  const { nama, npm, email, no_wa, password } = req.body || {};
  const isText = v => typeof v === 'string' && v.trim().length > 0;

  if (![nama, npm, email, no_wa, password].every(isText)) {
    return res.status(400).json({ message: 'Semua kolom wajib diisi.' });
  }
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
    return res.status(400).json({ message: 'Format email tidak valid.' });
  }
  if (password.length < 8) {
    return res.status(400).json({ message: 'Password minimal 8 karakter.' });
  }
  if (nama.trim().length > 100 || email.trim().length > 100 ||
    npm.trim().length > 20 || no_wa.trim().length > 20) {
    return res.status(400).json({ message: 'Ada isian yang terlalu panjang.' });
  }

  let conn;
  try {
    const hash = await bcrypt.hash(password, 10);
    conn = await oracledb.getPool().getConnection();
    await conn.execute(
      `INSERT INTO users (nama, npm, email, password, no_wa)
       VALUES (:nama, :npm, :email, :password, :no_wa)`,
      {
        nama: nama.trim(),
        npm: npm.trim(),
        email: email.trim().toLowerCase(),
        password: hash,
        no_wa: no_wa.trim(),
      },
      { autoCommit: true }
    );
    res.status(201).json({ message: 'Akun berhasil dibuat. Silakan masuk.' });
  } catch (err) {
    if (err.errorNum === 1) { // ORA-00001: unique constraint (npm / email)
      return res.status(409).json({ message: 'NPM atau email sudah terdaftar.' });
    }
    console.error(err);
    res.status(500).json({ message: 'Gagal membuat akun.' });
  } finally {
    if (conn) await conn.close();
  }
});

app.post('/api/auth/login', async (req, res) => {
  const email = String((req.body || {}).email || '').trim().toLowerCase();
  const password = String((req.body || {}).password || '');
  if (!email || !password) {
    return res.status(400).json({ message: 'Email dan password wajib diisi.' });
  }

  let conn;
  try {
    conn = await oracledb.getPool().getConnection();
    const result = await conn.execute(
      `SELECT id_user, nama, password, status_akun
       FROM users WHERE LOWER(email) = :email`,
      { email }
    );
    const user = result.rows[0];
    const cocok = user && await bcrypt.compare(password, user.PASSWORD);
    if (!cocok) {
      return res.status(401).json({ message: 'Email atau password salah.' });
    }
    if (user.STATUS_AKUN === 'banned') {
      return res.status(403).json({ message: 'Akun kamu diblokir karena pelanggaran.' });
    }
    req.session.regenerate(err => {
      if (err) return res.status(500).json({ message: 'Gagal membuat sesi.' });
      req.session.userId = user.ID_USER;
      res.status(200).json({ message: 'Berhasil masuk.' });
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memproses login.' });
  } finally {
    if (conn) await conn.close();
  }
});

app.get('/api/auth/me', requireLogin, async (req, res) => {
  let conn;
  try {
    conn = await oracledb.getPool().getConnection();
    const result = await conn.execute(
      `SELECT id_user, nama, email, status_akun FROM users WHERE id_user = :id`,
      { id: req.session.userId }
    );
    if (result.rows.length === 0) return res.status(401).json({ message: 'Sesi tidak valid.' });
    res.status(200).json(lower(result.rows)[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal mengambil data akun.' });
  } finally {
    if (conn) await conn.close();
  }
});

app.post('/api/auth/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.status(200).json({ message: 'Berhasil keluar.' });
  });
});

// ---------- LELANG ----------

// Katalog lelang aktif (dari VIEW)
app.get('/api/lelang', async (req, res) => {
  let conn;
  try {
    conn = await oracledb.getPool().getConnection();
    const result = await conn.execute(
      `SELECT id_lelang, nama_barang, kategori, kondisi, foto_url, nama_penjual,
              harga_awal, kelipatan_bid, harga_tertinggi_saat_ini,
              total_penawaran AS jumlah_bid, waktu_selesai,
              'berlangsung' AS status_lelang
       FROM v_lelang_aktif
       ORDER BY waktu_selesai`
    );
    res.status(200).json(lower(result.rows));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal mengambil data lelang' });
  } finally {
    if (conn) await conn.close();
  }
});

// Detail satu lelang
app.get('/api/lelang/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(404).json({ message: 'Lelang tidak ditemukan' });
  let conn;
  try {
    conn = await oracledb.getPool().getConnection();
    const result = await conn.execute(
      `SELECT sl.id_lelang, sl.id_barang, b.nama_barang, b.deskripsi, b.kategori,
              b.kondisi, b.foto_url, u.nama AS nama_penjual,
              sl.harga_awal, sl.kelipatan_bid, sl.harga_tertinggi_saat_ini,
              (SELECT COUNT(*) FROM riwayat_bid rb WHERE rb.id_lelang = sl.id_lelang) AS jumlah_bid,
              sl.status_lelang, sl.waktu_selesai
       FROM sesi_lelang sl
       JOIN barang b ON sl.id_barang = b.id_barang
       JOIN users u ON b.id_penjual = u.id_user
       WHERE sl.id_lelang = :id`,
      { id },
      { fetchInfo: { DESKRIPSI: { type: oracledb.STRING } } }
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Lelang tidak ditemukan' });
    res.status(200).json(lower(result.rows)[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal mengambil detail lelang' });
  } finally {
    if (conn) await conn.close();
  }
});

// Riwayat bid satu lelang (terbaru dulu)
app.get('/api/lelang/:id/bids', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(404).json({ message: 'Lelang tidak ditemukan' });
  let conn;
  try {
    conn = await oracledb.getPool().getConnection();
    const result = await conn.execute(
      `SELECT rb.id_bid, u.nama AS penawar, rb.nominal_bid, rb.waktu_bid
       FROM riwayat_bid rb
       JOIN users u ON rb.id_penawar = u.id_user
       WHERE rb.id_lelang = :id
       ORDER BY rb.waktu_bid DESC, rb.id_bid DESC`,
      { id }
    );
    res.status(200).json(lower(result.rows));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal mengambil riwayat bid' });
  } finally {
    if (conn) await conn.close();
  }
});

// Pasang bid (TRANSACTION: lock baris -> validasi -> INSERT -> COMMIT / ROLLBACK)
app.post('/api/lelang/:id/bids', requireLogin, async (req, res) => {
  const idLelang = Number(req.params.id);
  const nominal = Number((req.body || {}).nominal_bid);
  if (!Number.isInteger(idLelang)) {
    return res.status(404).json({ message: 'Lelang tidak ditemukan' });
  }
  if (!Number.isSafeInteger(nominal) || nominal <= 0) {
    return res.status(400).json({ message: 'Nominal bid harus berupa angka bulat positif.' });
  }

  let conn;
  try {
    conn = await oracledb.getPool().getConnection();
    // Oracle: transaksi dimulai otomatis, autoCommit default false.

    // 1. Akun harus masih aktif
    const u = await conn.execute(
      `SELECT status_akun FROM users WHERE id_user = :id_akun`,
      { id_akun: req.session.userId }
    );
    if (u.rows.length === 0) throw new HttpError(401, 'Sesi tidak valid.');
    if (u.rows[0].STATUS_AKUN !== 'aktif') {
      throw new HttpError(403, 'Akun kamu diblokir karena pelanggaran.');
    }

    // 2. Kunci baris lelang supaya dua bid bersamaan tidak saling menimpa
    const l = await conn.execute(
      `SELECT sl.kelipatan_bid, sl.harga_tertinggi_saat_ini, sl.status_lelang,
              sl.waktu_selesai, b.id_penjual
       FROM sesi_lelang sl
       JOIN barang b ON sl.id_barang = b.id_barang
       WHERE sl.id_lelang = :id
       FOR UPDATE OF sl.harga_tertinggi_saat_ini`,
      { id: idLelang }
    );
    if (l.rows.length === 0) throw new HttpError(404, 'Lelang tidak ditemukan');
    const lelang = l.rows[0];

    // 3. Validasi aturan lelang (dihitung server, bukan percaya browser)
    if (lelang.STATUS_LELANG !== 'berlangsung' || new Date(lelang.WAKTU_SELESAI) <= new Date()) {
      throw new HttpError(409, 'Lelang sudah berakhir.');
    }
    if (lelang.ID_PENJUAL === req.session.userId) {
      throw new HttpError(403, 'Kamu tidak boleh menawar barang milikmu sendiri.');
    }
    const tertinggi = Number(lelang.HARGA_TERTINGGI_SAAT_INI);
    const kelipatan = Number(lelang.KELIPATAN_BID);
    const minimum = tertinggi + kelipatan;
    if (nominal < minimum) {
      throw new HttpError(409, `Harga tertinggi sudah berubah. Tawaran minimum sekarang Rp ${minimum.toLocaleString('id-ID')}.`);
    }
    if ((nominal - tertinggi) % kelipatan !== 0) {
      throw new HttpError(400, `Tawaran harus mengikuti kelipatan Rp ${kelipatan.toLocaleString('id-ID')}.`);
    }

    // 4. Simpan bid. Harga tertinggi diperbarui otomatis oleh trigger
    //    trg_update_harga_tertinggi, jadi tidak perlu UPDATE manual.
    await conn.execute(
      `INSERT INTO riwayat_bid (id_lelang, id_penawar, nominal_bid)
       VALUES (:id_lelang, :id_penawar, :nominal)`,
      { id_lelang: idLelang, id_penawar: req.session.userId, nominal }
    );

    await conn.commit();
    res.status(201).json({ message: 'Penawaran berhasil disimpan' });
  } catch (err) {
    // ROLLBACK: batalkan semua perubahan dan lepaskan kunci baris
    if (conn) { try { await conn.rollback(); } catch (e) { /* abaikan */ } }
    if (err instanceof HttpError) {
      return res.status(err.status).json({ message: err.message });
    }
    console.error(err);
    res.status(500).json({ message: 'Gagal menyimpan penawaran.' });
  } finally {
    if (conn) await conn.close();
  }
});
// ---------- BANTUAN ----------

function kirimError(res, err, pesanDefault) {
  if (err instanceof HttpError) return res.status(err.status).json({ message: err.message });
  console.error(err);
  return res.status(500).json({ message: pesanDefault });
}

async function rollbackAman(conn) {
  if (conn) { try { await conn.rollback(); } catch (e) { /* abaikan */ } }
}

// ---------- DASHBOARD PENJUAL ----------

app.get('/api/me/lelang', requireLogin, async (req, res) => {
  let conn;
  try {
    conn = await oracledb.getPool().getConnection();
    const result = await conn.execute(
      `SELECT sl.id_lelang, sl.id_barang, b.nama_barang, b.deskripsi, b.kategori,
              b.kondisi, b.foto_url, u.nama AS nama_penjual,
              sl.harga_awal, sl.kelipatan_bid, sl.harga_tertinggi_saat_ini,
              (SELECT COUNT(*) FROM riwayat_bid rb WHERE rb.id_lelang = sl.id_lelang) AS jumlah_bid,
              sl.status_lelang, sl.waktu_selesai
       FROM sesi_lelang sl
       JOIN barang b ON sl.id_barang = b.id_barang
       JOIN users u ON b.id_penjual = u.id_user
       WHERE b.id_penjual = :id_akun
       ORDER BY sl.waktu_selesai DESC`,
      { id_akun: req.session.userId },
      { fetchInfo: { DESKRIPSI: { type: oracledb.STRING } } }
    );
    res.status(200).json(lower(result.rows));
  } catch (err) {
    kirimError(res, err, 'Gagal mengambil lelang milikmu.');
  } finally {
    if (conn) await conn.close();
  }
});

// ---------- BUAT LELANG (barang + sesi dalam SATU transaksi) ----------

app.post('/api/lelang', requireLogin, async (req, res) => {
  const b = req.body || {};
  const teks = (v, min, max) =>
    typeof v === 'string' && v.trim().length >= min && v.trim().length <= max;
  const hargaAwal = Number(b.harga_awal);
  const kelipatan = Number(b.kelipatan_bid);
  const durasi = Number(b.durasi_jam);
  const foto = b.foto_url ? String(b.foto_url).trim() : null;

  if (!teks(b.nama_barang, 1, 150)) return res.status(400).json({ message: 'Nama barang wajib diisi (maks. 150 karakter).' });
  if (!teks(b.kategori, 1, 50)) return res.status(400).json({ message: 'Kategori wajib diisi.' });
  if (!teks(b.kondisi, 1, 50)) return res.status(400).json({ message: 'Kondisi wajib diisi.' });
  if (!teks(b.deskripsi, 15, 500)) return res.status(400).json({ message: 'Deskripsi harus 15–500 karakter.' });
  if (foto && foto.length > 500) return res.status(400).json({ message: 'URL foto terlalu panjang.' });
  if (!Number.isSafeInteger(hargaAwal) || hargaAwal < 0 || hargaAwal > 9999999999) {
    return res.status(400).json({ message: 'Harga awal tidak valid.' });
  }
  if (!Number.isSafeInteger(kelipatan) || kelipatan <= 0 || kelipatan > 9999999999) {
    return res.status(400).json({ message: 'Kelipatan bid tidak valid.' });
  }
  if (![6, 12, 24, 48, 72].includes(durasi)) {
    return res.status(400).json({ message: 'Durasi lelang tidak valid.' });
  }

  let conn;
  try {
    conn = await oracledb.getPool().getConnection();

    const u = await conn.execute(
      `SELECT status_akun FROM users WHERE id_user = :id_akun`,
      { id_akun: req.session.userId }
    );
    if (u.rows.length === 0) throw new HttpError(401, 'Sesi tidak valid.');
    if (u.rows[0].STATUS_AKUN !== 'aktif') throw new HttpError(403, 'Akun kamu diblokir karena pelanggaran.');

    const barang = await conn.execute(
      `INSERT INTO barang (id_penjual, nama_barang, deskripsi, kategori, kondisi, foto_url)
       VALUES (:id_penjual, :nama_barang, :deskripsi, :kategori, :kondisi, :foto_url)
       RETURNING id_barang INTO :id_barang`,
      {
        id_penjual: req.session.userId,
        nama_barang: b.nama_barang.trim(),
        deskripsi: b.deskripsi.trim(),
        kategori: b.kategori.trim(),
        kondisi: b.kondisi.trim(),
        foto_url: foto,
        id_barang: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      }
    );
    const idBarang = barang.outBinds.id_barang[0];

    const sesi = await conn.execute(
      `INSERT INTO sesi_lelang (id_barang, harga_awal, kelipatan_bid, harga_tertinggi_saat_ini, waktu_selesai)
       VALUES (:id_barang, :harga_awal, :kelipatan, :harga_tertinggi,
               SYSTIMESTAMP + NUMTODSINTERVAL(:durasi, 'HOUR'))
       RETURNING id_lelang INTO :id_lelang`,
      {
        id_barang: idBarang,
        harga_awal: hargaAwal,
        kelipatan,
        harga_tertinggi: hargaAwal,
        durasi,
        id_lelang: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      }
    );

    await conn.commit();
    res.status(201).json({ id_lelang: sesi.outBinds.id_lelang[0], message: 'Lelang dibuat' });
  } catch (err) {
    await rollbackAman(conn);
    if (err.errorNum === 2290) { // CHECK constraint (mis. nilai kondisi)
      return res.status(400).json({ message: 'Nilai kondisi barang tidak valid.' });
    }
    kirimError(res, err, 'Gagal membuat lelang.');
  } finally {
    if (conn) await conn.close();
  }
});

// ---------- TUTUP LELANG (STORED PROCEDURE) ----------

app.post('/api/lelang/:id/tutup', requireLogin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(404).json({ message: 'Lelang tidak ditemukan' });

  let conn;
  try {
    conn = await oracledb.getPool().getConnection();

    const l = await conn.execute(
      `SELECT b.id_penjual
       FROM sesi_lelang sl JOIN barang b ON sl.id_barang = b.id_barang
       WHERE sl.id_lelang = :id`,
      { id }
    );
    if (l.rows.length === 0) throw new HttpError(404, 'Lelang tidak ditemukan');
    if (l.rows[0].ID_PENJUAL !== req.session.userId) {
      throw new HttpError(403, 'Hanya penjual yang boleh menutup lelang ini.');
    }

    try {
      await conn.execute(`BEGIN sp_selesaikan_lelang(:id); END;`, { id });
    } catch (err) {
      if (err.errorNum === 20001) throw new HttpError(409, 'Lelang ini sudah selesai atau dibatalkan.');
      throw err;
    }

    const t = await conn.execute(
      `SELECT total_bayar FROM transaksi_pemenang WHERE id_lelang = :id`,
      { id }
    );
    const pesan = t.rows.length > 0
      ? 'Lelang ditutup. Pemenang dan transaksi sudah tercatat.'
      : 'Lelang ditutup tanpa penawar.';
    res.status(200).json({ message: pesan });
  } catch (err) {
    kirimError(res, err, 'Gagal menutup lelang.');
  } finally {
    if (conn) await conn.close();
  }
});

// ---------- BATALKAN LELANG ----------

app.post('/api/lelang/:id/batal', requireLogin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(404).json({ message: 'Lelang tidak ditemukan' });

  let conn;
  try {
    conn = await oracledb.getPool().getConnection();

    // Kunci baris lelang supaya tidak bentrok dengan bid yang masuk bersamaan
    const l = await conn.execute(
      `SELECT sl.status_lelang, b.id_penjual
       FROM sesi_lelang sl JOIN barang b ON sl.id_barang = b.id_barang
       WHERE sl.id_lelang = :id
       FOR UPDATE OF sl.status_lelang`,
      { id }
    );
    if (l.rows.length === 0) throw new HttpError(404, 'Lelang tidak ditemukan');
    if (l.rows[0].ID_PENJUAL !== req.session.userId) {
      throw new HttpError(403, 'Hanya penjual yang boleh membatalkan lelang ini.');
    }
    if (l.rows[0].STATUS_LELANG !== 'berlangsung') {
      throw new HttpError(409, 'Lelang ini sudah selesai atau dibatalkan.');
    }

    const c = await conn.execute(
      `SELECT COUNT(*) AS jumlah FROM riwayat_bid WHERE id_lelang = :id`,
      { id }
    );
    if (c.rows[0].JUMLAH > 0) {
      throw new HttpError(409, 'Lelang yang sudah memiliki penawaran tidak bisa dibatalkan.');
    }

    await conn.execute(
      `UPDATE sesi_lelang SET status_lelang = 'batal' WHERE id_lelang = :id`,
      { id }
    );
    await conn.commit();
    res.status(200).json({ message: 'Lelang dibatalkan.' });
  } catch (err) {
    await rollbackAman(conn);
    kirimError(res, err, 'Gagal membatalkan lelang.');
  } finally {
    if (conn) await conn.close();
  }
});
initPool()
  .then(() => app.listen(process.env.PORT || 3000, () =>
    console.log('Server jalan di port', process.env.PORT || 3000)))
  .catch((err) => { console.error('Gagal konek ke Oracle:', err); process.exit(1); });