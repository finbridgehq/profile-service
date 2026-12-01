import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CompleteInvestorProfileResource } from './complete-investor-profile.resource';

const completeInvestorProfile = {
  dni: '44556677',
  firstName: 'Andrés',
  lastName: 'Mendoza',
  contactPhone: '+51 988776655',
  billingAddress: {
    street: 'Calle Los Pinos 456',
    city: 'Lima',
    state: 'Lima',
    postalCode: '15074',
    country: 'Perú',
  },
};

const validateProfile = (body: object) =>
  validate(plainToInstance(CompleteInvestorProfileResource, body));

describe('CompleteInvestorProfileResource', () => {
  it('accepts a complete investor profile', async () => {
    const errors = await validateProfile(completeInvestorProfile);

    expect(errors).toHaveLength(0);
  });

  it('rejects a DNI with 7 digits', async () => {
    const errors = await validateProfile({
      ...completeInvestorProfile,
      dni: '4455667',
    });

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('dni');
    expect(errors[0].constraints?.matches).toBe(
      'El DNI debe tener exactamente 8 dígitos.',
    );
  });

  it('flags an empty field of the billing address', async () => {
    const errors = await validateProfile({
      ...completeInvestorProfile,
      billingAddress: { ...completeInvestorProfile.billingAddress, street: '' },
    });

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('billingAddress');
    expect(errors[0].children?.[0].property).toBe('street');
    expect(errors[0].children?.[0].constraints?.isNotEmpty).toBeDefined();
  });
});
