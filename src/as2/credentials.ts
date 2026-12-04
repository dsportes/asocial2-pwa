import d from './descriptors'
import { AppExc } from '../src-fw/base'
import { Registry } from '../src-fw/registry'

import stores from '../starter/allstores'
import { $t } from '../starter/util'
import { $Credential } from '../src-fw/documents'
import { $Perimeter, $Def } from '../src-fw/subscription'

let n = 0, nf = 0, exc: AppExc | undefined

/* Classe ayant des sous-classes: *****************************************************
- aucun document n'est instantiable avec cette classe
*/
class AS2$Credential extends $Credential {
}
if (!exc) { n++; exc = Registry.register(AS2$Credential, d.AS2$Credential) }

/* Sous classes de AS2$Credentials ******************************************************
- N'A PAS de _descriptor
- est register en tant que sous-classe de AS2@Credential
*/
class AS2$Credential_CoDir extends $Credential {
  static _manager = true
  static _role = 'ad'

  getPerimeters () : $Perimeter[] {
    return [
      new $Perimeter(this.svc, this.org, '', 'CoDir', '1', 'AS2_codir', false, 
        [new $Def('CoDir')], this.name )
    ]
  }
  get hasDispProps () { return true }

  async dispProps () {
    const ui = stores.ui
    await ui.diagDisplay($t('TYPE_AS2_membrecodir_det', [this.props.name]))
  }
}
if (!exc) { n++; exc = Registry.registerSubClass(AS2$Credential_CoDir, AS2$Credential, 'CoDir') }

class AS2$Credential_Redaction extends $Credential {
  static _manager = true
  static _role = 'ad'

  getPerimeters () : $Perimeter[] {
    return [
      new $Perimeter(this.svc, this.org, '', 'Redaction', '1', 'AS2_redac', false, 
        [new $Def('Redaction')], this.name )
    ]
  }
  get hasDispProps () { return true }

  async dispProps () {
    const ui = stores.ui
    await ui.diagDisplay($t('TYPE_AS2_membreredaction_det', [this.props.name]))
  }
}
if (!exc) { n++; exc = Registry.registerSubClass(AS2$Credential_Redaction, AS2$Credential, 'Redaction') }

export class AS2$Credential_Auteur extends $Credential {

  getPerimeters () : $Perimeter[] {
    const defs1 = [ new $Def('Auteur/' + this.docPk), new $Def('Publication/auteur/' + this.docPk) ]
    const p1 = new $Perimeter(this.svc, this.org, '', 'Auteur', this.docPk, 'AS2_auteur', 
        true, defs1, this.name )
    return [ p1 ]
  }
  get hasDispProps () { return true }

  async dispProps () {
    const ui = stores.ui
    let m = $t('TYPE_AS2_auteur_det', [this.props.name])
    if (this.props.trig) m += ' \n ' + $t('TYPE_AS2_auteur_trigramme_det', [this.props.trig])
    await ui.diagDisplay(m)
  }

}
if (!exc) { n++; exc = Registry.registerSubClass(AS2$Credential_Auteur, AS2$Credential, 'Auteur') }

export const AS2CredentialsReport = () : AppExc | undefined => {
  if (!exc)
    console.log(`AS2CredentialsLoading: ${n} documents, ${nf} forms`)
  else {
    console.log(`AS2CredentialsLoading FAILED: ${exc.toString()}`)
    return exc
  }
}
