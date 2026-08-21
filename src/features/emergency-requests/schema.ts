import { z } from "zod";

export const emergencyRequestSchema = z.object({
  categoryId: z.coerce.number().int().positive("Select a request category."),
  requestedForName: z.string().trim().min(2, "Enter the passenger's name.").max(120),
  requestedForPhone: z.string().trim().min(7, "Enter a valid contact number.").max(30),
  passengerCount: z.coerce.number().int().min(1, "At least one passenger is required.").max(20),
  requiresWheelchair: z.boolean(),
  requiresStretcher: z.boolean(),
  medicalOrAccessibilityNotes: z.string().trim().max(2000).optional(),
  requestDetails: z.string().trim().min(10, "Describe the transport need in at least 10 characters.").max(3000),
  addressLine: z.string().trim().min(5, "Enter a pickup address.").max(300),
  barangay: z.string().trim().min(2, "Enter the barangay.").max(120),
  landmark: z.string().trim().max(300).optional(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

export type EmergencyRequestValues = z.infer<typeof emergencyRequestSchema>;
