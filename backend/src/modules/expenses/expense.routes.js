import { Router } from 'express';
import * as controller from './expense.controller.js';
import { AppError } from '../../utils/AppError.js';
const router = Router();
router.param('id', (req, res, next, id) =>
  next(/^[a-f\d]{24}$/i.test(id) ? undefined : new AppError('Invalid expense ID.')),
);
router.get('/', controller.list);
router.get('/summary', controller.summary);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.remove);
export default router;
