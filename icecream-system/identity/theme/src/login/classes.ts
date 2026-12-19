import type { ClassKey } from 'keycloakify/login'

const input =
  'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background ' +
  'placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring ' +
  'focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive'

const button =
  'inline-flex h-10 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md px-4 py-2 ' +
  'text-sm font-medium ring-offset-background transition-colors focus-visible:outline-hidden focus-visible:ring-2 ' +
  'focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50'

const outlineButton = 'border border-input bg-background hover:bg-accent hover:text-accent-foreground'

// Same orange focus ring as inputs and buttons (spec: Accessible form controls).
const focusRing =
  'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background'

const checkbox = `h-4 w-4 shrink-0 cursor-pointer rounded-sm border-input accent-primary ${focusRing}`

export const classes = {
  kcHtmlClass: '',
  kcBodyClass: '',

  // Forms
  kcFormClass: 'space-y-4',
  kcFormGroupClass: 'space-y-2',
  kcFormGroupErrorClass: '',
  kcFormGroupHeader: 'text-base font-semibold',
  kcContentWrapperClass: 'space-y-1',
  kcLabelWrapperClass: 'flex items-center gap-2',
  kcLabelClass: 'block text-sm font-medium leading-none text-foreground',
  kcInputWrapperClass: 'space-y-2',
  kcInputClass: input,
  kcTextareaClass: `${input} min-h-[80px]`,
  kcInputLargeClass: '',
  kcInputGroup: 'relative flex items-center [&>input]:pr-11',
  kcInputErrorMessageClass: 'block text-sm font-medium text-destructive',
  kcInputHelperTextBeforeClass: 'block text-sm text-muted-foreground',
  kcInputHelperTextAfterClass: 'block text-sm text-muted-foreground',
  kcFormSettingClass: 'flex flex-wrap items-center justify-between gap-2',
  kcFormOptionsClass: 'mb-0', // first child of a `space-y-2` group: no gap below it, as in Tailwind v3
  kcFormOptionsWrapperClass: 'text-sm',
  kcFormButtonsClass: 'mt-2 flex flex-col gap-3',
  kcFormButtonsWrapperClass: 'flex flex-col gap-3',

  // Password visibility (UserProfileFormFields and other default pages)
  kcFormPasswordVisibilityButtonClass:
    'absolute right-1 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground ' +
    'hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring',
  kcFormPasswordVisibilityIconShow: 'ic-icon ic-icon-eye',
  kcFormPasswordVisibilityIconHide: 'ic-icon ic-icon-eye-off',

  // Checkboxes and radios
  kcCheckboxInputClass: checkbox,
  kcCheckInputClass: checkbox,
  kcCheckClass: 'flex items-center gap-2',
  kcCheckLabelClass: 'text-sm',
  kcInputClassCheckbox: 'flex items-center gap-2 text-sm',
  kcInputClassCheckboxInput: checkbox,
  kcInputClassCheckboxLabel: 'text-sm',
  kcInputClassRadio: 'flex items-center gap-2 text-sm',
  kcInputClassRadioInput: `h-4 w-4 shrink-0 cursor-pointer accent-primary ${focusRing}`,
  kcInputClassRadioLabel: 'text-sm',
  kcInputClassRadioCheckboxLabelDisabled: 'opacity-50',

  // Buttons
  kcButtonClass: button,
  kcButtonPrimaryClass: 'bg-primary text-primary-foreground hover:bg-primary/90',
  kcButtonDefaultClass: outlineButton,
  kcButtonBlockClass: 'w-full',
  kcButtonLargeClass: 'h-11',

  // Info / sign-up area
  kcSignUpClass: 'mt-6 text-center text-sm text-foreground',
  kcInfoAreaWrapperClass: '',

  // Social providers
  kcFormSocialAccountSectionClass: 'mt-6 space-y-3',
  kcFormSocialAccountListClass: 'grid gap-2',
  kcFormSocialAccountListGridClass: 'grid-cols-2',
  kcFormSocialAccountListButtonClass: `${button} ${outlineButton} w-full`,
  kcFormSocialAccountGridItem: '',
  kcFormSocialAccountNameClass: '',
  kcCommonLogoIdP: 'h-4 w-4',

  // Authenticator selection / OTP
  kcSelectAuthListClass: 'space-y-2',
  kcSelectAuthListItemClass:
    'flex w-full cursor-pointer items-center gap-3 rounded-md border border-border bg-background p-3 text-left ' +
    'transition-colors hover:bg-accent/20',
  kcSelectAuthListItemIconClass: 'text-primary',
  kcSelectAuthListItemBodyClass: 'flex-1',
  kcSelectAuthListItemHeadingClass: 'text-sm font-medium',
  kcSelectAuthListItemDescriptionClass: 'text-sm text-muted-foreground',
  kcSelectAuthListItemArrowClass: 'text-muted-foreground',
  // OTP radios sit inside the `space-y-2` input wrapper. Tailwind v4 puts that gap below each child,
  // so set the margins explicitly to keep the v3 layout (8px above every item but the first).
  kcLoginOTPListInputClass: 'mt-2 mb-0 first:mt-0',
  kcLoginOTPListClass: 'mt-2 mb-0 flex flex-wrap gap-2',
  kcLoginOTPListItemHeaderClass: 'flex items-center gap-2',
  kcLoginOTPListItemTitleClass: 'text-sm font-medium',
  kcAuthenticatorDefaultClass: 'text-primary',

  // Recovery codes
  kcRecoveryCodesList:
    'grid grid-cols-1 gap-1 rounded-md border border-border bg-secondary p-4 font-code text-sm sm:grid-cols-2',
  kcRecoveryCodesActions: 'flex gap-2',
  kcRecoveryCodesConfirmation: 'flex items-center gap-2 text-sm',
  kcRecoveryCodesWarning: 'rounded-md border border-primary/60 bg-primary/10 p-3 text-sm',

  kcSrOnlyClass: 'sr-only',
} satisfies Partial<Record<ClassKey, string>>
