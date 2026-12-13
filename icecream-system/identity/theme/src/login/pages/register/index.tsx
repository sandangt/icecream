import { BaseLayout } from '../_components'
import { RegisterForm } from './register-form'
import type { RegisterFormProps } from './_models'

const Page = (props: RegisterFormProps) => {
  const { kcContext, i18n, doUseDefaultCss, Template, classes, UserProfileFormFields, doMakeUserConfirmPassword } =
    props
  const { messageHeader, messagesPerField } = kcContext
  const { msg, advancedMsg } = i18n
  return (
    <BaseLayout
      kcContext={kcContext}
      i18n={i18n}
      doUseDefaultCss={doUseDefaultCss}
      classes={classes}
      headerNode={messageHeader !== undefined ? advancedMsg(messageHeader) : msg('registerTitle')}
      displayMessage={messagesPerField.exists('global')}
      displayRequiredFields
    >
      <RegisterForm
        kcContext={kcContext}
        i18n={i18n}
        classes={classes}
        doUseDefaultCss={doUseDefaultCss}
        UserProfileFormFields={UserProfileFormFields}
        doMakeUserConfirmPassword={doMakeUserConfirmPassword}
        Template={Template}
      />
    </BaseLayout>
  )
}

export default Page
