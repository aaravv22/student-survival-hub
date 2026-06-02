import { z } from 'zod';

const productCategories = ['BOOKS', 'ELECTRONICS', 'HOSTEL_ITEMS', 'CYCLES', 'FURNITURE', 'OTHER'] as const;
const productConditions = ['NEW', 'LIKE_NEW', 'GOOD', 'FAIR', 'POOR'] as const;
const complaintCategories = ['MAINTENANCE', 'CLEANLINESS', 'NOISE', 'FOOD', 'WIFI', 'WATER', 'ELECTRICITY', 'OTHER'] as const;
const complaintStatuses = ['PENDING', 'IN_PROGRESS', 'RESOLVED', 'REJECTED'] as const;
const eventCategories = ['COLLEGE', 'CLUB', 'WORKSHOP', 'COMPETITION', 'OTHER'] as const;

const optionalString = z.string().trim().optional().transform((value) => value || undefined);
const optionalNullableString = z.string().trim().optional().transform((value) => value || undefined);

export const createProductSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(2000),
  price: z.coerce.number().positive(),
  category: z.enum(productCategories),
  condition: z.enum(productConditions),
  images: z.array(z.string().url()).max(8).optional().default([]),
  location: optionalString,
});

export const updateProductSchema = createProductSchema.partial().extend({
  isSold: z.boolean().optional(),
});

export const createNoteSchema = z.object({
  title: z.string().trim().min(3).max(160),
  description: optionalString,
  subject: z.string().trim().min(2).max(80),
  semester: z.coerce.number().int().min(1).max(8).optional(),
  fileUrl: z.string().trim().url(),
  fileName: z.string().trim().min(3).max(255),
  fileSize: z.coerce.number().int().positive().optional(),
});

export const createInternshipSchema = z.object({
  title: z.string().trim().min(3).max(120),
  company: z.string().trim().min(2).max(120),
  description: z.string().trim().min(10).max(2500),
  location: optionalString,
  type: z.string().trim().min(2).max(40).optional(),
  stipend: optionalString,
  duration: optionalString,
  applyLink: z.string().trim().url(),
  deadline: z.coerce.date().optional(),
});

export const createComplaintSchema = z.object({
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().min(10).max(2000),
  category: z.enum(complaintCategories),
  images: z.array(z.string().url()).max(8).optional().default([]),
  roomNumber: optionalNullableString,
  hostelBlock: optionalNullableString,
});

export const updateComplaintStatusSchema = z.object({
  status: z.enum(complaintStatuses),
  adminResponse: optionalNullableString,
});

export const createEventSchema = z.object({
  title: z.string().trim().min(3).max(140),
  description: z.string().trim().min(10).max(2500),
  date: z.coerce.date(),
  endDate: z.coerce.date().optional(),
  location: z.string().trim().min(2).max(160),
  category: z.enum(eventCategories),
  image: z.string().trim().url().optional(),
  maxAttendees: z.coerce.number().int().positive().max(5000).optional(),
}).superRefine((value, ctx) => {
  if (value.endDate && value.endDate <= value.date) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['endDate'],
      message: 'End date must be after the start date',
    });
  }
});
