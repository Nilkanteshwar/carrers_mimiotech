const express = require('express');
const multer = require('multer');
const cors = require('cors');
const dotenv = require('dotenv');
const { createClient } = require('@supabase/supabase-js');

dotenv.config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const app = express();
app.use(cors());
const upload = multer();

app.post('/upload', upload.single('resume'), async (req, res) => {
  try {
    const file = req.file;
    const body = req.body || {};

    if (!file) return res.status(400).json({ error: 'No file uploaded' });

    const path = `resumes/${Date.now()}_${file.originalname}`;

    const { error: uploadError } = await supabase.storage
      .from('resumes')
      .upload(path, file.buffer, { contentType: file.mimetype });

    if (uploadError) {
      console.error('Storage upload error:', uploadError);
      return res.status(500).json({ error: uploadError.message || uploadError });
    }

    const { data: publicData } = supabase.storage.from('resumes').getPublicUrl(path);
    const resumeUrl = publicData?.publicUrl || null;

    const record = {
      name: body.name,
      email: body.email,
      phone: body.phone,
      last_ctc: body.lastCtc || null,
      expected_ctc: body.expectedCtc || null,
      notice_period: body.noticePeriod || null,
      notice_end_date: body.noticeEndDate || null,
      resume_url: resumeUrl,
      created_at: new Date().toISOString(),
      status:5,
        current_location

    };

    const { error: insertError } = await supabase.from('candidates').insert([record]);
    if (insertError) {
      console.error('Insert error:', insertError);
      return res.status(500).json({ error: insertError.message || insertError });
    }

    res.json({ ok: true });
  } catch (err) {
    console.error('Upload server error:', err);
    res.status(500).json({ error: String(err) });
  }
});

const port = process.env.PORT || 3333;
app.listen(port, () => console.log(`Upload server listening on ${port}`));
