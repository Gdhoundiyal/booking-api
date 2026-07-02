import { Request, Response } from 'express';
import { Types } from 'mongoose';
import { User } from '../models/User';
import { Session } from '../models/Session';
import { ApiError } from '../utils/ApiError';
import { catchAsync } from '../utils/catchAsync';

// API 1 - Create User POST /users
export const createUser = catchAsync(async (req: Request, res: Response) => {
  const { fullName, email, phone, password } = req.body;

  if (!fullName || !email || !phone || !password) {
    throw new ApiError(400, 'fullName, email, phone and password are required');
  }

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    throw new ApiError(409, 'A user with this email already exists');
  }

  const user = await User.create({ fullName, email, phone, password })
  const userData = {
    _id: user._id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };

  res.status(201).json({
    success: true,
    data: userData,
  });
});

// API 6 - User Session List
export const getUserSessions = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  if (!Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid user id');
  }

  const user = await User.findById(id);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const userId = new Types.ObjectId(id);

  const result = await Session.aggregate([
    { $match: { userId } },
    {
      $lookup: {
        from: 'teachers',
        localField: 'teacherId',
        foreignField: '_id',
        as: 'teacher',
      },
    },
    { $unwind: '$teacher' },
    {
      $project: {
        startTime: 1,
        endTime: 1,
        status: 1,
        completedAt: 1,
        'teacher.fullName': 1,
        'teacher.specialization': 1,
      },
    },
    {
      $facet: {
        upcoming: [
          { $match: { status: 'BOOKED' } },
          { $sort: { startTime: 1 } },
        ],
        completed: [
          { $match: { status: 'COMPLETED' } },
          { $sort: { startTime: -1 } },
        ],
      },
    },
  ]);

  const { upcoming, completed } = result[0];

  res.status(200).json({
    success: true,
    data: {
      upcomingSessions: upcoming,
      completedSessions: completed,
    },
  });
});
