import { Request, Response } from 'express';
import { Teacher } from '../models/Teacher';
import { ApiError } from '../utils/ApiError';
import { catchAsync } from '../utils/catchAsync';

export const createTeacher = catchAsync(async (req: Request, res: Response) => {
  const { fullName, email, specialization, experience } = req.body;

  if (!fullName || !email || !specialization || experience === undefined) {
    throw new ApiError(400, 'fullName, email, specialization and experience are required');
  }

  const existingTeacher = await Teacher.findOne({ email: email.toLowerCase() });
  if (existingTeacher) {
    throw new ApiError(409, 'A teacher with this email already exists');
  }

  const teacher = await Teacher.create({ fullName, email, specialization, experience });

  res.status(201).json({
    success: true,
    data: teacher,
  });
});

export const getTeachers = catchAsync(async (_req: Request, res: Response) => {
  const teachers = await Teacher.find().sort({ createdAt: -1 });
  res.status(200).json({
    success: true,
    data: teachers,
  });
});
