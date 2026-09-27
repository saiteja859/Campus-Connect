import express from 'express';
const router = express.Router();
import {
    addPlacementResult,
    getPlacementResults,
    deletePlacementResult,
} from '../controllers/placementController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

router.route('/')
    .post(protect, admin, addPlacementResult)
    .get(protect, getPlacementResults);

router.route('/:id')
    .delete(protect, admin, deletePlacementResult);

export default router;
