const express = require('express');
const mongoose = require('mongoose');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Koneksi MongoDB
mongoose.connect('mongodb://localhost:27017/photography-gallery', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

// Schema Sesi Client
const SesiClientSchema = new mongoose.Schema({
  slug: { type: String, unique: true, required: true },
  link_folder_drive: { type: String, required: true },
  catatan_umum: String,
  status: { type: String, default: 'pending' },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

const SesiClient = mongoose.model('SesiClient', SesiClientSchema);

// Schema Pilihan Client
const PilihanClientSchema = new mongoose.Schema({
  sesi_id: { type: mongoose.Schema.Types.ObjectId, required: true },
  photo_ids: [String],
  catatan_per_foto: Object,
  catatan_umum: String,
  submitted_at: { type: Date, default: Date.now }
});

const PilihanClient = mongoose.model('PilihanClient', PilihanClientSchema);

// HILANG, karena kita menggunakan API key dari admin

// Endpoint: Get semua sesi client (untuk admin)
app.get('/api/sesi-client', async (req, res) => {
  try {
    const sesis = await SesiClient.find().sort({ created_at: -1 });
    res.json(sesis);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching sesi client' });
  }
});

// Endpoint: Create sesi client (untuk admin)
app.post('/api/sesi-client', async (req, res) => {
  try {
    const { slug, link_folder_drive, catatan_umum } = req.body;

    // Generate slug otomatis jika tidak diberikan
    const saveSlug = slug || `client-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    const sesi = new SesiClient({
      slug: saveSlug,
      link_folder_drive,
      catatan_umum
    });

    await sesi.save();
    res.status(201).json(sesi);
  } catch (error) {
    res.status(500).json({ message: 'Error creating sesi client', error: error.message });
  }
});

// Endpoint: Get sesi client by slug
app.get('/api/sesi-client/:slug', async (req, res) => {
  try {
    const sesi = await SesiClient.findOne({ slug: req.params.slug });
    if (!sesi) {
      return res.status(404).json({ message: 'Sesi client tidak ditemukan' });
    }
    res.json(sesi);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching sesi client' });
  }
});

// Endpoint: Submit pilihan client
app.post('/api/pilihan-client', async (req, res) => {
  try {
    const { sesi_id, photo_ids, catatan_per_foto, catatan_umum } = req.body;

    const pilihan = new PilihanClient({
      sesi_id: sesi_id,
      photo_ids,
      catatan_per_foto,
      catatan_umum
    });

    await pilihan.save();

    // Update status sesi ke 'processing'
    await SesiClient.findByIdAndUpdate(sesi_id, {
      status: 'processing',
      updated_at: Date.now()
    });

    res.status(201).json(pilihan);
  } catch (error) {
    res.status(500).json({ message: 'Error submitting pilihan client', error: error.message });
  }
});

// Endpoint: Get pilihan client by sesi slug
app.get('/api/pilihan-client/:slug', async (req, res) => {
  try {
    const sesi = await SesiClient.findOne({ slug: req.params.slug });
    if (!sesi) {
      return res.status(404).json({ message: 'Sesi client tidak ditemukan' });
    }

    const pilihan = await PilihanClient.findOne({ sesi_id: sesi._id })
      .sort({ submitted_at: -1 });

    if (pilihan) {
      res.json({
        ...pilihan.toObject(),
        sesi_link: sesi.link_folder_drive
      });
    } else {
      res.json(null);
    }
  } catch (error) {
    res.status(500).json({ message: 'Error fetching pilihan client' });
  }
});

// Endpoint: Fetch photos from Google Drive
app.get('/api/fotos/:slug', async (req, res) => {
  try {
    const sesi = await SesiClient.findOne({ slug: req.params.slug });
    if (!sesi) {
      return res.status(404).json({ message: 'Sesi client tidak ditemukan' });
    }

    // Extract folder ID from link
    const folderId = sesi.link_folder_drive.match(/\/folders\/([a-zA-Z0-9_-]+)/)?.[1];
    if (!folderId) {
      return res.status(400).json({ message: 'Link folder Google Drive tidak valid' });
    }

    // Fetch photos from Google Drive API
    const response = await axios.get('https://www.googleapis.com/drive/v3/files', {
      params: {
        q: `'${folderId}' in parents and trashed = false`,
        fields: 'nextPageToken,files(id,name,mimeType,thumbnailLink,size)',
        key: sesi.link_folder_drive.includes('AIzaSy') ? 'USE_YOUR_API_KEY_HERE' : null
      }
    });

    // Filter only image and video files
    const photos = response.data.files.filter(file =>
      file.mimeType.startsWith('image/') || file.mimeType.startsWith('video/')
    );

    res.json({
      sesi: {
        _id: sesi._id,
        slug: sesi.slug,
        catatan_umum: sesi.catatan_umum
      },
      photos: photos.map(photo => ({
        id: photo.id,
        name: photo.name,
        mime: photo.mimeType,
        thumb: photo.thumbnailLink.replace(/sz=s\d+/, 'sz=600'),
        kind: photo.mimeType.startsWith('video/') ? 'video' : 'image'
      }))
    });
  } catch (error) {
    console.error('Error fetching photos:', error.message);
    res.status(500).json({ message: 'Error fetching photos', error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Client API server running on port ${PORT}`);
});
