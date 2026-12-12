import { email, SchemaPath, validate } from '@angular/forms/signals';
import { DOMAIN_WITH_TLD } from '../constants/auth.constants';

export function emailAddress(path: SchemaPath<string>) {
  email(path, { message: "That doesn't look like an email address" });
  validate(path, ({ value }) => {
    const v = value().trim();
    if (!v.includes('@') || DOMAIN_WITH_TLD.test(v)) return undefined;
    return { kind: 'emailDomain', message: 'Add the domain ending, like name@company.com' };
  });
}
