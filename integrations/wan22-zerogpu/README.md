---
title: CDS Studio Wan 2.2
emoji: 🎬
colorFrom: blue
colorTo: green
sdk: gradio
app_file: app.py
pinned: false
---

# CDS Studio — Wan 2.2 ZeroGPU

Starter Gradio Space for a **short-clip Wan 2.2 TI2V-5B test** on Hugging Face ZeroGPU.

## Deploy from an Android phone

1. Sign in to Hugging Face. A free personal account must be in good standing, have a verified email, and be at least 30 days old to host a free ZeroGPU Space.
2. Create a new **Gradio Space** and select **ZeroGPU** hardware in its Settings.
3. Upload the contents of this folder to the root of the new Space:
   - `app.py`
   - `requirements.txt`
   - `README.md`
4. Wait for the Space to build and download the model. The first startup can take a long time.
5. Open the Space on the phone and test a short prompt.

## Important limits

- Free ZeroGPU accounts currently receive a limited daily GPU quota (the published free tier is 5 minutes per 24 hours).
- The first version deliberately limits output to 480p, 33 or 49 frames, and 8–12 inference steps.
- Wan 2.2 TI2V-5B is a large model. Its official model card reports that a 5-second 720p generation can take under 9 minutes on a consumer GPU; the short-clip settings here are an experiment, not a guarantee that every generation will fit the free quota.
- Queue wait, hardware availability, model cold-start, and runtime limits are controlled by Hugging Face.
- Do not put a Hugging Face access token in this repository or in browser JavaScript.

## Model

`Wan-AI/Wan2.2-TI2V-5B-Diffusers`, Apache-2.0. This starter uses the Diffusers main branch because the model card requires updates not yet included in the stable PyPI release.

## CDS Studio integration plan

Phase 1: use this Space as a standalone personal studio from Android.

Phase 2: CDS Studio provides a **Wan 2.2** page that stores the Space URL on the current device and opens it. The user signs in to their own Hugging Face account, generates a clip, and downloads it to the phone. Automatic import of generated MP4 clips into a CDS project is not implemented yet; it must be added separately.

Phase 3: only after testing the Space API and confirming how Hugging Face applies per-user ZeroGPU quotas to authenticated API calls, add an API bridge. Cloudflare D1 stores job metadata and R2 stores finished clips; neither service performs GPU inference.

## Why no Cloudflare GPU container?

The current CDS Studio Worker/Queue code is orchestration only. It cannot turn a CPU Worker or ordinary container into a GPU. Keep GPU inference on ZeroGPU; keep accounts, project metadata, job state and file storage on Cloudflare.
