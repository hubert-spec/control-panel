from fastapi import APIRouter

from app.routes.auth import router as auth_router
from app.routes.dashboard import router as dashboard_router
from app.routes.websites import router as websites_router
from app.routes.templates import router as templates_router
from app.routes.deployments import router as deployments_router
from app.routes.users import router as users_router
from app.routes.api_keys import router as api_keys_router
from app.routes.logs import router as logs_router

api_router = APIRouter(prefix="/api/v1")

api_router.include_router(auth_router)
api_router.include_router(dashboard_router)
api_router.include_router(websites_router)
api_router.include_router(templates_router)
api_router.include_router(deployments_router)
api_router.include_router(users_router)
api_router.include_router(api_keys_router)
api_router.include_router(logs_router)
