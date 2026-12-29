import os
import tempfile
import uuid

import gradio as gr
import spaces
import torch
from diffusers import WanPipeline
from diffusers.utils import export_to_video

MODEL_ID = "Wan-AI/Wan2.2-TI2V-5B-Diffusers"

# ZeroGPU requires the pipeline to be initialized at module scope.
# The GPU allocation itself is requested only inside the decorated function.
pipe = WanPipeline.from_pretrained(
    MODEL_ID,
    torch_dtype=torch.bfloat16,
)
pipe.to("cuda")


@spaces.GPU(duration=300)
def generate_video(prompt: str, seed: int, frame_count: int, steps: int):
    prompt = (prompt or "").strip()
    if len(prompt) < 8:
        raise gr.Error("Décris la scène avec au moins quelques mots.")
    if len(prompt) > 1200:
        raise gr.Error("Le prompt est trop long (maximum 1 200 caractères).")
    if frame_count not in (33, 49):
        raise gr.Error("Durée non autorisée pour le quota gratuit.")
    if steps not in (8, 10, 12):
        raise gr.Error("Nombre d'étapes non autorisé.")

    generator = torch.Generator(device="cuda").manual_seed(int(seed))
    result = pipe(
        prompt=prompt,
        negative_prompt=(
            "low quality, blurry, flicker, distorted anatomy, extra limbs, "
            "text, watermark, static image"
        ),
        height=480,
        width=832,
        num_frames=frame_count,
        num_inference_steps=steps,
        guidance_scale=5.0,
        generator=generator,
    )

    output_path = os.path.join(
        tempfile.gettempdir(), f"wan22-{uuid.uuid4().hex}.mp4"
    )
    export_to_video(result.frames[0], output_path, fps=24)
    return output_path


with gr.Blocks(title="CDS Studio — Wan 2.2") as demo:
    gr.Markdown(
        """
        # CDS Studio — Wan 2.2
        Génération vidéo expérimentale gratuite, dans la limite du quota
        Hugging Face ZeroGPU de votre propre compte.
        
        **Version de test :** clips courts, 480p, file d'attente possible.
        """
    )
    prompt = gr.Textbox(
        label="Description de la vidéo",
        placeholder=(
            "Une jeune femme africaine marche dans un village au coucher "
            "du soleil, travelling cinématographique..."
        ),
        lines=5,
        max_lines=8,
        max_length=1200,
    )
    with gr.Row():
        seed = gr.Number(label="Seed", value=2027, precision=0)
        frames = gr.Radio(
            choices=[("Environ 1,3 seconde", 33), ("Environ 2 secondes", 49)],
            value=33,
            label="Durée du clip",
        )
        steps = gr.Radio(
            choices=[8, 10, 12],
            value=8,
            label="Qualité / étapes",
        )
    run = gr.Button("Générer avec Wan 2.2", variant="primary")
    video = gr.Video(label="Vidéo générée", format="mp4")
    run.click(
        fn=generate_video,
        inputs=[prompt, seed, frames, steps],
        outputs=video,
    )
    gr.Markdown(
        """
        **Important :** le quota GPU gratuit est limité et partagé selon
        les règles Hugging Face. Une génération peut être refusée ou
        interrompue si le quota journalier ou le temps d'exécution est dépassé.
        Ne soumettez pas de données privées ou confidentielles.
        """
    )

demo.queue(default_concurrency_limit=1)

if __name__ == "__main__":
    demo.launch()
