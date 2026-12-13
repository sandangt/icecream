import DefaultPage from 'keycloakify/login/DefaultPage'
import { PageProps } from 'keycloakify/login/pages/PageProps'
import { UserProfileFormFieldsProps } from 'keycloakify/login/UserProfileFormFieldsProps'
import { LazyOrNot } from 'keycloakify/tools/LazyOrNot'
import { KcContext } from 'keycloakify/login/KcContext'

import { I18n } from '@/login/i18n'

import { BaseLayout } from '../_components'

type DefaultPageProps = PageProps<KcContext, I18n> & {
  UserProfileFormFields: LazyOrNot<(props: UserProfileFormFieldsProps) => React.ReactElement<any, any>>
  doMakeUserConfirmPassword: boolean
}

const Page = ({
  kcContext,
  i18n,
  classes,
  doUseDefaultCss,
  UserProfileFormFields,
  doMakeUserConfirmPassword,
}: DefaultPageProps) => (
  <DefaultPage
    kcContext={kcContext}
    i18n={i18n}
    classes={classes}
    Template={BaseLayout}
    doUseDefaultCss={doUseDefaultCss}
    UserProfileFormFields={UserProfileFormFields}
    doMakeUserConfirmPassword={doMakeUserConfirmPassword}
  />
)

export default Page
