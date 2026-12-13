import { PageProps } from 'keycloakify/login/pages/PageProps'

import { I18n } from '@/login/i18n'
import { KcContext } from '@/login/KcContext'

export type LoginFormProps = PageProps<Extract<KcContext, { pageId: 'login.ftl' }>, I18n>
