import { Router } from 'express';
import { CATEGORIES } from './category.constants.js';
const router = Router();
router.get('/', (req, res) => res.json({ data: CATEGORIES }));
export default router;
