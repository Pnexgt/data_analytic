from fastapi import APIRouter, BackgroundTasks
from app.ml.train import train_model, get_model_status, training_state
from pydantic import BaseModel
import uuid

router = APIRouter(prefix="/api/ml", tags=["ml"])

class TrainingResponse(BaseModel):
    status: str
    message: str
    job_id: str

def run_training_job(job_id: str):
    """Background task to run model training"""
    result = train_model(job_id)
    return result

@router.post("/train")
async def start_training(background_tasks: BackgroundTasks):
    """
    Trigger a model training job in the background.
    Returns immediately with a job_id that can be used to track progress.
    """
    job_id = str(uuid.uuid4())
    
    # Initialize training state
    training_state[job_id] = {
        "status": "running",
        "progress": 0,
        "message": "Initializing training...",
        "metrics": None
    }
    
    # Run training in background
    background_tasks.add_task(run_training_job, job_id)
    
    return {
        "status": "started",
        "message": "Model training started",
        "job_id": job_id
    }

@router.get("/train/{job_id}")
def get_training_progress(job_id: str):
    """
    Get the progress of a specific training job.
    """
    if job_id not in training_state:
        return {"status": "not_found", "message": "Training job not found"}
    
    return training_state[job_id]

@router.get("/status")
def model_status():
    """
    Get status of all models.
    """
    return get_model_status()

