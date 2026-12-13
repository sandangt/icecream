import { createGetKcContextMock } from 'keycloakify/login/KcContext'

import { kcEnvDefaults, themeNames } from '../kc.gen'
import type { KcContextExtension, KcContextExtensionPerPage } from './KcContext'

const kcContextExtension: KcContextExtension = {
  themeName: themeNames[0],
  properties: {
    ...kcEnvDefaults,
  },
}

export const { getKcContextMock } = createGetKcContextMock({
  kcContextExtension,
  kcContextExtensionPerPage: {} satisfies KcContextExtensionPerPage,
  overrides: {},
  overridesPerPage: {},
})

const realmPresets = {
  local: { rememberMe: true, resetPasswordAllowed: true, registrationAllowed: true },
  dev: { rememberMe: false, resetPasswordAllowed: false, registrationAllowed: false },
} as const

export const getPreviewKcContext = () => {
  const params = new URLSearchParams(window.location.search)
  const pageId = (params.get('page') ?? 'login.ftl') as Parameters<typeof getKcContextMock>[0]['pageId']
  const realmName = params.get('realm') === 'dev' ? 'dev' : 'local'
  const withError = params.get('error') === '1'

  return getKcContextMock({
    pageId,
    overrides: {
      realm: realmPresets[realmName],
      ...(withError
        ? {
            message: { type: 'error', summary: 'Invalid username or password.' },
            messagesPerField: {
              existsError: (...fields: string[]) => fields.some((f) => ['username', 'password', 'email'].includes(f)),
              exists: (...fields: string[]) => fields.some((f) => ['username', 'password', 'email'].includes(f)),
              get: (field: string) => (field === 'email' ? 'Email already exists.' : 'Invalid username or password.'),
              getFirstError: () => 'Invalid username or password.',
              printIfExists: <T>(field: string, text: T) =>
                ['username', 'password', 'email'].includes(field) ? text : undefined,
            },
          }
        : {}),
    } as never,
  })
}
