import express, { Application } from 'express';
import cors from 'cors';
import userRoutes from './routes/userRoutes';
import teacherRoutes from './routes/teacherRoutes';
import sessionRoutes from './routes/sessionRoutes';
import { errorHandler } from './middlewares/errorHandler';

const app: Application = express();

app.use(cors());
// app.use(cors({
//   origin: [
//     process.env.FRONTEND_URL || "http://localhost:3000"
//   ],
//   methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
//   credentials: true
// }));
app.use(express.json());

app.use('/users', userRoutes);
app.use('/teachers', teacherRoutes);
app.use('/sessions', sessionRoutes);

// global error handler 
app.use(errorHandler);

export default app;
