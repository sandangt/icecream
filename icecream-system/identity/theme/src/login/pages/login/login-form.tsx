import { useState } from 'react'
import { kcSanitize } from 'keycloakify/lib/kcSanitize'
import { getKcClsx } from 'keycloakify/login/lib/kcClsx'
import { Eye, EyeOff } from 'lucide-react'

import { linkClass } from './_constants'
import type { LoginFormProps } from './_models'

export const LoginForm = (props: LoginFormProps) => {
  const { kcContext, i18n, doUseDefaultCss, classes } = props
  const { kcClsx } = getKcClsx({ doUseDefaultCss, classes })

  const { realm, url, usernameHidden, login, auth, messagesPerField, enableWebAuthnConditionalUI, authenticators } =
    kcContext

  const { msg, msgStr } = i18n

  const [isLoginButtonDisabled, setIsLoginButtonDisabled] = useState(false)
  const [isPasswordRevealed, setIsPasswordRevealed] = useState(false)

  const webAuthnButtonId = 'authenticateWebAuthnButton'

  const hasCredentialError = messagesPerField.existsError('username', 'password')
  const credentialError = hasCredentialError ? kcSanitize(messagesPerField.getFirstError('username', 'password')) : ''

  const usernameLabel = !realm.loginWithEmailAllowed
    ? msg('username')
    : !realm.registrationEmailAsUsername
      ? msg('usernameOrEmail')
      : msg('email')

  return (
    <>
      {realm.password && (
        <form
          id="kc-form-login"
          className="space-y-4"
          onSubmit={() => {
            setIsLoginButtonDisabled(true)
            return true
          }}
          action={url.loginAction}
          method="post"
        >
          {!usernameHidden && (
            <div className={kcClsx('kcFormGroupClass')}>
              <label htmlFor="username" className={kcClsx('kcLabelClass')}>
                {usernameLabel}
              </label>
              <input
                id="username"
                className={kcClsx('kcInputClass')}
                name="username"
                defaultValue={login.username ?? ''}
                type="text"
                autoFocus
                autoComplete={enableWebAuthnConditionalUI ? 'username webauthn' : 'username'}
                aria-invalid={hasCredentialError}
                aria-describedby={hasCredentialError ? 'input-error' : undefined}
              />
            </div>
          )}

          <div className={kcClsx('kcFormGroupClass')}>
            <label htmlFor="password" className={kcClsx('kcLabelClass')}>
              {msg('password')}
            </label>
            <div className="relative flex items-center">
              <input
                id="password"
                className={`${kcClsx('kcInputClass')} pr-11`}
                name="password"
                type={isPasswordRevealed ? 'text' : 'password'}
                autoComplete="current-password"
                autoFocus={usernameHidden}
                aria-invalid={hasCredentialError}
                aria-describedby={hasCredentialError ? 'input-error' : undefined}
              />
              <button
                type="button"
                className={kcClsx('kcFormPasswordVisibilityButtonClass')}
                aria-label={msgStr(isPasswordRevealed ? 'hidePassword' : 'showPassword')}
                aria-controls="password"
                aria-pressed={isPasswordRevealed}
                onClick={() => setIsPasswordRevealed((revealed) => !revealed)}
              >
                {isPasswordRevealed ? (
                  <EyeOff className="h-4 w-4" aria-hidden />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden />
                )}
              </button>
            </div>
            {hasCredentialError && (
              // The visible copy is the in-card alert; fall back to an inline message if there is none.
              <span
                id="input-error"
                className={kcContext.message === undefined ? kcClsx('kcInputErrorMessageClass') : 'sr-only'}
                aria-live="polite"
                dangerouslySetInnerHTML={{ __html: credentialError }}
              />
            )}
          </div>

          {realm.rememberMe && !usernameHidden && (
            <div className="flex items-center gap-2">
              <input
                id="rememberMe"
                name="rememberMe"
                type="checkbox"
                className={kcClsx('kcCheckboxInputClass')}
                defaultChecked={!!login.rememberMe}
              />
              <label htmlFor="rememberMe" className="text-sm text-foreground">
                {msg('rememberMe')}
              </label>
            </div>
          )}

          <div id="kc-form-buttons" className="pt-2">
            <input type="hidden" id="id-hidden-input" name="credentialId" value={auth.selectedCredential} />
            <input
              disabled={isLoginButtonDisabled}
              className={kcClsx('kcButtonClass', 'kcButtonPrimaryClass', 'kcButtonBlockClass', 'kcButtonLargeClass')}
              name="login"
              id="kc-login"
              type="submit"
              value={msgStr('doLogIn')}
            />
          </div>

          {realm.resetPasswordAllowed && (
            <p className="text-center text-sm">
              <a href={url.loginResetCredentialsUrl} className={linkClass}>
                {msg('doForgotPassword')}
              </a>
            </p>
          )}
        </form>
      )}

      {enableWebAuthnConditionalUI && (
        <>
          <form id="webauth" action={url.loginAction} method="post">
            <input type="hidden" id="clientDataJSON" name="clientDataJSON" />
            <input type="hidden" id="authenticatorData" name="authenticatorData" />
            <input type="hidden" id="signature" name="signature" />
            <input type="hidden" id="credentialId" name="credentialId" />
            <input type="hidden" id="userHandle" name="userHandle" />
            <input type="hidden" id="error" name="error" />
          </form>
          {authenticators !== undefined && authenticators.authenticators.length !== 0 && (
            <form id="authn_select" className="hidden">
              {authenticators.authenticators.map((authenticator, i) => (
                <input key={i} type="hidden" name="authn_use_chk" readOnly value={authenticator.credentialId} />
              ))}
            </form>
          )}
          <input
            id={webAuthnButtonId}
            type="button"
            className={`mt-4 ${kcClsx('kcButtonClass', 'kcButtonDefaultClass', 'kcButtonBlockClass', 'kcButtonLargeClass')}`}
            value={msgStr('passkey-doAuthenticate')}
          />
        </>
      )}
    </>
  )
}
