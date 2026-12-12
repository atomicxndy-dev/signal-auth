import { RegisterModel } from '../models/register-form.model';

export const EMPTY_REGISTER_MODEL: RegisterModel = {
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
  accountType: 'personal',
  company: '',
  terms: false,
  newsletter: false,
};

export const STRENGTH_LABELS = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'];
