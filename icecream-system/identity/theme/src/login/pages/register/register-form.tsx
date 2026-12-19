import { useLayoutEffect, useState } from 'react'
import { kcSanitize } from 'keycloakify/lib/kcSanitize'
import { getKcClsx } from 'keycloakify/login/lib/kcClsx'
import type { RegisterFormProps } from './_models'

const linkClass =
  'font-medium text-foreground underline underline-offset-4 decoration-primary decoration-2 ' +
  'hover:decoration-foreground rounded-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2'

export const RegisterForm = (props: RegisterFormProps) => {
  const { kcContext, i18n, doUseDefaultCss, classes, UserProfileFormFields, doMakeUserConfirmPassword } = props

  const { kcClsx } = getKcClsx({ doUseDefaultCss, classes })

  const {
    url,
    messagesPerField,
    recaptchaRequired,
    recaptchaVisible,
    recaptchaSiteKey,
    recaptchaAction,
    termsAcceptanceRequired,
  } = kcContext

  const { msg, msgStr } = i18n

  const [isFormSubmittable, setIsFormSubmittable] = useState(false)
  const [areTermsAccepted, setAreTermsAccepted] = useState(false)

  useLayoutEffect(() => {
    const w = window as unknown as Record<string, unknown>
    w['onSubmitRecaptcha'] = () => {
      ;(document.getElementById('kc-register-form') as HTMLFormElement | null)?.requestSubmit()
    }
    return () => {
      delete w['onSubmitRecaptcha']
    }
  }, [])

  const isInvisibleRecaptcha = recaptchaRequired && !recaptchaVisible && recaptchaAction !== undefined
  const submitClass = kcClsx('kcButtonClass', 'kcButtonPrimaryClass', 'kcButtonBlockClass', 'kcButtonLargeClass')

  return (
    <form id="kc-register-form" className="space-y-4" action={url.registrationAction} method="post">
      {/* Labelled fields from the realm's user profile; each error renders below its field
            with aria-invalid. Username is omitted by Keycloak when email is the username. */}
      <UserProfileFormFields
        kcContext={kcContext}
        i18n={i18n}
        kcClsx={kcClsx}
        onIsFormSubmittableValueChange={setIsFormSubmittable}
        doMakeUserConfirmPassword={doMakeUserConfirmPassword}
      />

      {termsAcceptanceRequired && (
        <div className="space-y-2 rounded-md border border-border bg-secondary p-3 text-sm">
          <p className="font-medium">{msg('termsTitle')}</p>
          <div id="kc-registration-terms-text" className="text-muted-foreground">
            {msg('termsText')}
          </div>
          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="termsAccepted"
              name="termsAccepted"
              className={kcClsx('kcCheckboxInputClass')}
              checked={areTermsAccepted}
              onChange={(e) => setAreTermsAccepted(e.target.checked)}
              aria-invalid={messagesPerField.existsError('termsAccepted')}
            />
            <label htmlFor="termsAccepted">{msg('acceptTerms')}</label>
          </div>
          {messagesPerField.existsError('termsAccepted') && (
            <span
              id="input-error-terms-accepted"
              className={kcClsx('kcInputErrorMessageClass')}
              aria-live="polite"
              dangerouslySetInnerHTML={{
                __html: kcSanitize(messagesPerField.get('termsAccepted')),
              }}
            />
          )}
        </div>
      )}

      {recaptchaRequired && (recaptchaVisible || recaptchaAction === undefined) && (
        <div
          className="g-recaptcha"
          data-size="compact"
          data-sitekey={recaptchaSiteKey}
          data-action={recaptchaAction}
        />
      )}

      <div id="kc-form-buttons" className="pt-2">
        {isInvisibleRecaptcha ? (
          <button
            className={`${submitClass} g-recaptcha`}
            data-sitekey={recaptchaSiteKey}
            data-callback="onSubmitRecaptcha"
            data-action={recaptchaAction}
            type="submit"
          >
            {msg('doRegister')}
          </button>
        ) : (
          <input
            disabled={!isFormSubmittable || (termsAcceptanceRequired && !areTermsAccepted)}
            className={submitClass}
            type="submit"
            value={msgStr('doRegister')}
          />
        )}
      </div>

      <p id="kc-form-options" className="text-center text-sm">
        <a href={url.loginUrl} className={linkClass}>
          {msg('backToLogin')}
        </a>
      </p>
    </form>
  )
}
