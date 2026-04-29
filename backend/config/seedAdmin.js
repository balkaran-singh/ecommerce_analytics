import bcrypt from 'bcrypt'
import { DEFAULT_ADMIN_EMAIL, DEFAULT_ADMIN_PASSWORD } from './adminConfig.js'
import Admin from '../models/Admin.js'

export const seedDefaultAdmin = async () => {
  const passwordHash = await bcrypt.hash(DEFAULT_ADMIN_PASSWORD, 10)

  await Admin.updateOne(
    { email: DEFAULT_ADMIN_EMAIL },
    {
      $set: {
        email: DEFAULT_ADMIN_EMAIL,
        passwordHash,
      },
    },
    { upsert: true },
  )

  console.log('Default admin account is ensured in MongoDB (admins collection).')
}