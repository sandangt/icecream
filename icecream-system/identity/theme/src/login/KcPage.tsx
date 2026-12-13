import { lazy, Suspense } from 'react'

import { classes } from './classes'
import { useI18n } from './i18n'
import type { KcContext } from './KcContext'
import '../index.css'

const UserProfileFormFields = lazy(() => import('keycloakify/login/UserProfileFormFields'))
const LoginPage = lazy(() => import('./pages/login'))
const RegisterPage = lazy(() => import('./pages/register'))
const DefaultPage = lazy(() => import('./pages/default'))

const doMakeUserConfirmPassword = true
const doUseDefaultCss = false

export default function KcPage(props: { kcContext: KcContext }) {
  const { kcContext } = props
  const { i18n } = useI18n({ kcContext })

  return (
    <Suspense>
      {(() => {
        switch (kcContext.pageId) {
          case 'login.ftl':
            return (
              <LoginPage
                kcContext={kcContext}
                i18n={i18n}
                classes={classes}
                doUseDefaultCss={doUseDefaultCss}
                Template={() => null}
              />
            )
          case 'register.ftl':
            return (
              <RegisterPage
                kcContext={kcContext}
                i18n={i18n}
                classes={classes}
                doUseDefaultCss={doUseDefaultCss}
                UserProfileFormFields={UserProfileFormFields}
                doMakeUserConfirmPassword={doMakeUserConfirmPassword}
                Template={() => null}
              />
            )
          default:
            return (
              <DefaultPage
                kcContext={kcContext}
                i18n={i18n}
                classes={classes}
                doUseDefaultCss={doUseDefaultCss}
                UserProfileFormFields={UserProfileFormFields}
                doMakeUserConfirmPassword={doMakeUserConfirmPassword}
                Template={() => null}
              />
            )
        }
      })()}
    </Suspense>
  )
}
