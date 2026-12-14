import { getKcClsx } from 'keycloakify/login/lib/kcClsx'
import { kcSanitize } from 'keycloakify/lib/kcSanitize'
import { useScript } from 'keycloakify/login/pages/Login.useScript'

import { BaseLayout } from '../_components'
import { LoginForm } from './login-form'
import { linkClass } from './_constants'
import type { LoginFormProps } from './_models'

const Page = (props: LoginFormProps) => {
  const { kcContext, i18n, doUseDefaultCss, Template, classes } = props
  const { kcClsx } = getKcClsx({ doUseDefaultCss, classes })
  const { social, realm, url, registrationDisabled } = kcContext
  const { msg } = i18n
  const webAuthnButtonId = 'authenticateWebAuthnButton'
  useScript({ webAuthnButtonId, kcContext, i18n })
  const showRegistration = realm.password && realm.registrationAllowed && !registrationDisabled

  return (
    <BaseLayout
      kcContext={kcContext}
      i18n={i18n}
      doUseDefaultCss={doUseDefaultCss}
      classes={classes}
      displayMessage
      headerNode={msg('loginAccountTitle')}
      displayInfo={showRegistration}
      infoNode={
        <span id="kc-registration">
          {msg('noAccount')}{' '}
          <a href={url.registrationUrl} className={linkClass}>
            {msg('doRegister')}
          </a>
        </span>
      }
      socialProvidersNode={
        realm.password &&
        social?.providers !== undefined &&
        social.providers.length !== 0 && (
          <div id="kc-social-providers" className={kcClsx('kcFormSocialAccountSectionClass')}>
            <div className="flex items-center gap-3 text-xs uppercase text-muted-foreground">
              <span className="h-px flex-1 bg-border" />
              {msg('identity-provider-login-label')}
              <span className="h-px flex-1 bg-border" />
            </div>
            <ul
              className={kcClsx(
                'kcFormSocialAccountListClass',
                social.providers.length > 3 && 'kcFormSocialAccountListGridClass',
              )}
            >
              {social.providers.map((p) => (
                <li key={p.alias}>
                  <a
                    id={`social-${p.alias}`}
                    className={kcClsx('kcFormSocialAccountListButtonClass')}
                    href={p.loginUrl}
                  >
                    {p.iconClasses && <i className={p.iconClasses} aria-hidden="true" />}
                    <span dangerouslySetInnerHTML={{ __html: kcSanitize(p.displayName) }} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )
      }
    >
      <LoginForm
        kcContext={kcContext}
        i18n={i18n}
        classes={classes}
        Template={Template}
        doUseDefaultCss={doUseDefaultCss}
      />
    </BaseLayout>
  )
}

export default Page
