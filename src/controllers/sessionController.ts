import { Request, Response } from 'express';
import { Session } from '../models/Session';
import { Teacher } from '../models/Teacher';
import { User } from '../models/User';
import { ApiError } from '../utils/ApiError';
import { catchAsync } from '../utils/catchAsync';

// API 2 - Create Session POST /sessions

export const createSession = catchAsync(async (req: Request, res: Response) => {
  const { teacherId, startTime, endTime } = req.body;

  if (!teacherId || !startTime || !endTime) {
    throw new ApiError(400, 'teacherId, startTime and endTime are required');
  }


  const teacher = await Teacher.findById(teacherId);
  if (!teacher) {
    throw new ApiError(404, 'Teacher not found');
  }

  const start = new Date(startTime);
  const end = new Date(endTime);

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    throw new ApiError(400, 'startTime and endTime must be valid dates');
  }

  if (end <= start) {
    throw new ApiError(400, 'endTime must be greater than startTime');
  }

  const session = await Session.create({
    teacherId,
    startTime: start,
    endTime: end,
    status: 'AVAILABLE',
  });

  res.status(201).json({
    success: true,
    data: session,
  });
});

// API 3 - Available Sessions for Booking GET 

export const getAvailableSessions = catchAsync(async (req: Request, res: Response) => {
  const { date } = req.query;

  if (!date) {
    throw new ApiError(400, 'date query param is required');
  }

  const timestamp = new Date(date as string).getTime();

  if (isNaN(timestamp)) {
    throw new ApiError(400, 'date must be a valid date in YYYY-MM-DD format');
  }

  const targetDate = new Date(timestamp);

  const startOfDay = new Date(
    Date.UTC(
      targetDate.getUTCFullYear(),
      targetDate.getUTCMonth(),
      targetDate.getUTCDate(),
      0,
      0,
      0,
      0
    )
  );

  const endOfDay = new Date(
    Date.UTC(
      targetDate.getUTCFullYear(),
      targetDate.getUTCMonth(),
      targetDate.getUTCDate(),
      23,
      59,
      59,
      999
    )
  )
// console.log('startOfDay:', startOfDay.toISOString(), 'endOfDay:', endOfDay.toISOString());
  const sessions = await Session.aggregate([
    {
      $match: {
        status: 'AVAILABLE',
        startTime: { $gte: startOfDay, $lte: endOfDay },
      },
    },
    {
      $lookup: {
        from: 'teachers',
        localField: 'teacherId',
        foreignField: '_id',
        as: 'teacherdata',
      },
    },
    { $unwind: '$teacherdata' },
    {
      $project: {
        startTime: 1,
        endTime: 1,
        status: 1,
        'teacherdata._id': 1,
        'teacherdata.fullName': 1,
        'teacherdata.specialization': 1,
        'teacherdata.experience': 1,
      },
    },
    { $sort: { startTime: 1 } },
  ]);

  res.status(200).json({
    success: true,
    data: sessions,
  });
});

// API 4 - Book Session POST /sessions/:id/book

export const bookSession = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { userId } = req.body;


  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const session = await Session.findById(id);
  if (!session) {
    throw new ApiError(404, 'Session not found');
  }

  if (session.status !== 'AVAILABLE') {
    throw new ApiError(400, 'Only AVAILABLE sessions can be booked');
  }

  session.status = 'BOOKED';
  session.userId = userId;
  await session.save();

  res.status(200).json({
    success: true,
    data: session,
  });
});

// API 5 - Mark Session Complete PATCH /sessions/:id/complete

export const completeSession = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  const session = await Session.findById(id);
  if (!session) {
    throw new ApiError(404, 'Session not found');
  }

  if (session.status !== 'BOOKED') {
    throw new ApiError(400, 'Only BOOKED sessions can be marked as completed');
  }

  session.status = 'COMPLETED';
  session.completedAt = new Date();
  await session.save();

  res.status(200).json({
    success: true,
    data: session,
  });
});
