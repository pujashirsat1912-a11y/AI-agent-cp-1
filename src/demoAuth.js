export const DEMO_CREDENTIALS = {
  username: 'demo',
  password: 'Demo@123',
}

export function isValidDemoCredentials(username, password) {
  return username.trim() === DEMO_CREDENTIALS.username &&
    password === DEMO_CREDENTIALS.password
}
