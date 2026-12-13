import { PageProps } from 'keycloakify/login/pages/PageProps'
import { UserProfileFormFieldsProps } from 'keycloakify/login/UserProfileFormFieldsProps'
import { LazyOrNot } from 'keycloakify/tools/LazyOrNot'
import { JSX } from 'react/jsx-runtime'

import { I18n } from '@/login/i18n'
import { KcContext } from '@/login/KcContext'

export type RegisterFormProps = PageProps<Extract<KcContext, { pageId: 'register.ftl' }>, I18n> & {
  UserProfileFormFields: LazyOrNot<(props: UserProfileFormFieldsProps) => JSX.Element>
  doMakeUserConfirmPassword: boolean
}
