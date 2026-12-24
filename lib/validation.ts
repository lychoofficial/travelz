import { z } from 'zod'

const phoneRegex = /^\+?[0-9][0-9\s-]{7,15}$/

const nameField = z
  .string()
  .trim()
  .min(2, 'Please enter your full name.')
  .max(80, 'Name is too long.')

const emailField = z.email('Enter a valid email address.').max(160, 'Email is too long.')

const phoneField = z
  .string()
  .trim()
  .regex(phoneRegex, 'Enter a valid phone number with country code.')

export const enquirySchema = z.object({
  name: nameField,
  email: emailField,
  phone: phoneField,
  travellers: z.coerce
    .number()
    .int('Travellers must be a whole number.')
    .min(1, 'At least one traveller is required.')
    .max(30, 'For groups above 30, please contact us directly.'),
  travelDate: z.string().min(1, 'Choose an approximate travel date.'),
  budget: z
    .union([z.coerce.number().min(0, 'Budget cannot be negative.').max(10000000), z.literal('')])
    .optional(),
  message: z
    .string()
    .trim()
    .min(10, 'Tell us a little more about your trip (at least 10 characters).')
    .max(1200, 'Please keep the message under 1200 characters.'),
  packageName: z.string().optional(),
  packageSlug: z.string().optional(),
})

/** Client-side mirror of the enquiry schema — the form works in strings, the action coerces. */
export const enquiryFormSchema = z.object({
  name: nameField,
  email: emailField,
  phone: phoneField,
  travelDate: z.string().min(1, 'Choose an approximate travel date.'),
  travellers: z
    .string()
    .min(1, 'Tell us how many people are travelling.')
    .refine((value) => {
      const count = Number(value)
      return Number.isInteger(count) && count >= 1 && count <= 30
    }, 'Enter between 1 and 30 travellers.'),
  budget: z
    .string()
    .refine(
      (value) => value.trim() === '' || (!Number.isNaN(Number(value)) && Number(value) >= 0),
      'Enter a valid budget amount.',
    ),
  message: z
    .string()
    .trim()
    .min(10, 'Tell us a little more about your trip (at least 10 characters).')
    .max(1200, 'Please keep the message under 1200 characters.'),
})

export type EnquiryFormValues = z.infer<typeof enquiryFormSchema>

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(8, 'Password must be at least 8 characters.'),
  remember: z.boolean().optional(),
})

export type LoginFormValues = z.infer<typeof loginSchema>

export const registerSchema = z
  .object({
    name: nameField,
    email: emailField,
    phone: phoneField,
    password: z
      .string()
      .min(8, 'Use at least 8 characters.')
      .regex(/[A-Za-z]/, 'Include at least one letter.')
      .regex(/[0-9]/, 'Include at least one number.'),
    confirmPassword: z.string(),
    acceptTerms: z.literal(true, 'Please accept the terms to continue.'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  })

export type RegisterFormValues = z.input<typeof registerSchema>

export const contactSchema = z.object({
  name: nameField,
  email: emailField,
  phone: phoneField,
  subject: z.string().trim().min(3, 'Add a short subject.').max(120),
  message: z.string().trim().min(10, 'Tell us a little more (at least 10 characters).').max(1200),
})

export type ContactFormValues = z.input<typeof contactSchema>

export const profileSchema = z.object({
  name: nameField,
  phone: phoneField,
  city: z.string().trim().max(80).optional(),
  dietary: z.string().trim().max(120).optional(),
  pace: z.string().trim().max(80).optional(),
  roomPreference: z.string().trim().max(160).optional(),
})

export type ProfileFormValues = z.input<typeof profileSchema>
