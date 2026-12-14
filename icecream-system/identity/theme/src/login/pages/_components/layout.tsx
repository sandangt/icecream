import { useEffect, type ReactNode } from 'react'
import { kcSanitize } from 'keycloakify/lib/kcSanitize'
import { useInitialize } from 'keycloakify/login/Template.useInitialize'
import type { TemplateProps } from 'keycloakify/login/TemplateProps'
import { getKcClsx } from 'keycloakify/login/lib/kcClsx'
import { ChevronDown, CircleAlert, CircleCheck, Globe, Info, RotateCcw, TriangleAlert } from 'lucide-react'

import iconPngUrl from '@/login/assets/icecream-icon-32.png'
import iconUrl from '@/login/assets/icecream-icon.svg'
import type { I18n } from '@/login/i18n'
import type { KcContext } from '@/login/KcContext'

const SITE_NAME = 'IceCream Shop'
const LOGO_NAME = 'Icecream'

type MessageType = NonNullable<KcContext['message']>['type']

const alertStyles: Record<MessageType, { box: string; icon: ReactNode }> = {
  error: {
    box: 'border-destructive/50 bg-destructive/10 text-destructive',
    icon: <CircleAlert className="h-5 w-5 shrink-0" aria-hidden />,
  },
  warning: {
    box: 'border-primary/60 bg-primary/10 text-foreground',
    icon: <TriangleAlert className="h-5 w-5 shrink-0 text-primary-foreground" aria-hidden />,
  },
  success: {
    box: 'border-success/50 bg-success/10 text-foreground',
    icon: <CircleCheck className="h-5 w-5 shrink-0 text-success" aria-hidden />,
  },
  info: {
    box: 'border-border bg-secondary text-secondary-foreground',
    icon: <Info className="h-5 w-5 shrink-0" aria-hidden />,
  },
}

/** Adds the icecream favicon (SVG with a PNG fallback), replacing any existing icon links. */
const useFavicon = () => {
  useEffect(() => {
    document.querySelectorAll("link[rel~='icon']").forEach((link) => link.remove())
    const links = [
      { type: 'image/svg+xml', href: iconUrl, sizes: 'any' },
      { type: 'image/png', href: iconPngUrl, sizes: '32x32' },
    ].map(({ type, href, sizes }) => {
      const link = document.createElement('link')
      link.rel = 'icon'
      link.type = type
      link.href = href
      link.setAttribute('sizes', sizes)
      document.head.appendChild(link)
      return link
    })
    return () => links.forEach((link) => link.remove())
  }, [])
}

export const BaseLayout = (props: TemplateProps<KcContext, I18n>) => {
  const {
    displayInfo = false,
    displayMessage = true,
    displayRequiredFields = false,
    headerNode,
    socialProvidersNode = null,
    infoNode = null,
    documentTitle,
    kcContext,
    i18n,
    doUseDefaultCss,
    classes,
    children,
  } = props

  const { kcClsx } = getKcClsx({ doUseDefaultCss, classes })
  const { msg, msgStr, currentLanguage, enabledLanguages } = i18n
  const { realm, auth, url, message, isAppInitiatedAction } = kcContext

  useEffect(() => {
    document.title = documentTitle ?? msgStr('loginTitle', realm.displayName || realm.name)
  }, [documentTitle, msgStr, realm.displayName, realm.name])

  useFavicon()

  const { isReadyToRender } = useInitialize({ kcContext, doUseDefaultCss })

  if (!isReadyToRender) {
    return null
  }

  const showAttemptedUsername = auth !== undefined && auth.showUsername && !auth.showResetCredentials

  const showMessage = displayMessage && message !== undefined && (message.type !== 'warning' || !isAppInitiatedAction)

  return (
    <div className="ic-page-background flex min-h-screen flex-col items-center justify-center px-4 py-10 sm:py-16">
      <header className="mb-8 flex items-center gap-3">
        <img src={iconUrl} alt="" aria-hidden="true" className="h-12 w-12" />
        <span className="font-headline text-3xl font-bold text-primary">{LOGO_NAME}</span>
      </header>

      <main className="w-full max-w-md rounded-lg border bg-card text-card-foreground shadow-lg">
        <div className="space-y-6 p-6 sm:p-8">
          {enabledLanguages.length > 1 && (
            <nav aria-label={msgStr('languages')} className="flex justify-end">
              <details className="relative text-sm">
                <summary className="inline-flex cursor-pointer list-none items-center gap-1 rounded-md border border-input bg-background px-3 py-1.5 font-medium hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                  <Globe className="h-4 w-4" aria-hidden />
                  {currentLanguage.label}
                  <ChevronDown className="h-4 w-4" aria-hidden />
                </summary>
                <ul className="absolute right-0 z-10 mt-1 max-h-64 w-48 overflow-y-auto rounded-md border bg-popover p-1 text-popover-foreground shadow-md">
                  {enabledLanguages.map(({ languageTag, label, href }) => (
                    <li key={languageTag}>
                      <a
                        href={href}
                        aria-current={languageTag === currentLanguage.languageTag ? 'true' : undefined}
                        className="block rounded-sm px-2 py-1.5 hover:bg-accent hover:text-accent-foreground aria-[current=true]:font-semibold"
                      >
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </details>
            </nav>
          )}

          <div className="space-y-2">
            {showAttemptedUsername ? (
              <div className="flex items-center justify-between gap-2 rounded-md border border-border bg-secondary px-3 py-2">
                <span id="kc-attempted-username" className="truncate text-sm font-medium">
                  {auth.attemptedUsername}
                </span>
                <a
                  id="reset-login"
                  href={url.loginRestartFlowUrl}
                  aria-label={msgStr('restartLoginTooltip')}
                  title={msgStr('restartLoginTooltip')}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden />
                </a>
              </div>
            ) : (
              <h1 id="kc-page-title" className="font-headline text-2xl font-semibold leading-tight tracking-tight">
                {headerNode}
              </h1>
            )}
            {displayRequiredFields && (
              <p className="text-sm text-muted-foreground">
                <span className="text-destructive">*</span> {msg('requiredFields')}
              </p>
            )}
          </div>

          {showMessage && (
            <div
              role={message.type === 'error' ? 'alert' : 'status'}
              className={`flex items-start gap-3 rounded-md border p-3 text-sm ${alertStyles[message.type].box}`}
            >
              {alertStyles[message.type].icon}
              <span className="kc-feedback-text" dangerouslySetInnerHTML={{ __html: kcSanitize(message.summary) }} />
            </div>
          )}

          <div id="kc-content">
            {children}

            {auth !== undefined && auth.showTryAnotherWayLink && (
              <form
                id="kc-select-try-another-way-form"
                action={url.loginAction}
                method="post"
                className="mt-4 text-center text-sm"
              >
                <input type="hidden" name="tryAnotherWay" value="on" />
                <button
                  type="submit"
                  id="try-another-way"
                  className="font-medium text-foreground underline-offset-4 hover:underline"
                >
                  {msg('doTryAnotherWay')}
                </button>
              </form>
            )}

            {socialProvidersNode}

            {displayInfo && (
              <div id="kc-info" className={kcClsx('kcSignUpClass')}>
                <div id="kc-info-wrapper" className={kcClsx('kcInfoAreaWrapperClass')}>
                  {infoNode}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="mt-8 text-center text-xs text-muted-foreground">
        &copy; {new Date().getFullYear()} {SITE_NAME}. All rights reserved.
      </footer>
    </div>
  )
}
