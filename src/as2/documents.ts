import d from './descriptors'
import { AppExc } from '../src-fw/base'
import { Registry, $Document } from '../src-fw/registry'
import { type SOA } from '../src-fw/base'

import stores from '../starter/allstores'
import { Operation } from '../src-fw/operation'

import { ADMIN$Status } from '../src-fw/fwdocuments'
import { $Credential, EmbedCred } from '../src-fw/documents'
import { $Subs, $SubsGenerator, $Perimeter } from '../src-fw/subscription'
import { eqNumberA } from '../src-fw/util'

let n = 0, nf = 0, exc: AppExc | undefined

/*********************************************************************************/
class AS2$Status extends ADMIN$Status {
}
if (!exc) { n++; exc = Registry.register(AS2$Status, d.AS2$Status) }

/*********************************************************************************/
export class AS2$EmbedCred extends EmbedCred {
  constructor (credId: string, props: any, docCl: string, docPk: string) {
    super(credId, props, docCl, docPk) }
}

/* Virtuels et enums **************************************************************/
export class AS2$CoDir extends $Document {
}
if (!exc) { n++; exc = Registry.register(AS2$CoDir, d.AS2$Codir) }

export class AS2$Redaction extends $Document {
}
if (!exc) { n++; exc = Registry.register(AS2$Redaction, d.AS2$Redaction) }

/*********************************************************************************/
export class AS2$Auteur extends $Document {
  // Donne le autid de svc/org/nom
  static autids: Map<string, string> = new Map()

  async compile () {}

  nomAuteur: string = '' // nom d'auteur
  autid: string = ''
  section: string = '' // section du Comité de Rédaction en charge de l'auteur
  creds?: Map<string, AS2$EmbedCred>

  static async autidParNom (soa: SOA, nom: string) : Promise<string> {
    const k = soa.svc + '/' + soa.org + '/' + nom
    let autid = AS2$Auteur.autids.get(k)
    if (autid) return autid
    const op = new Operation('AutidDeNom', soa.svc, soa.org)
    op.args.nom = nom
    try {
      const res = await op.post()
      autid = res.autid
      if (autid) {
        // Auteur.autids.set(k, autid)
        return autid
      } else return ''
    } catch (e) {
      op.ko(e)
      return ''
    }
  }

  static async get (org: string, autid?: string, autPk?: string) : Promise<AS2$Auteur | null> {
    const op = new Operation('AuteurDeId', 'AS2', org)
    const pk = autPk || AS2$Auteur.descriptor.pkValue({ autid: autid })
    op.sign(stores.safe.myCredOfDoc('AS2', org, 'Auteur', pk))
    op.args.autPk = pk
    try {
      const res = await op.post()
      return res.auteur
    } catch (e) { op.ko(e); return null }
  }

  static async listeParSection (org: string, section: string, cred: $Credential)
  : Promise<AS2$Auteur[]> {
    const lst: AS2$Auteur[] = []
    const op = new Operation('ListeAuteursSection', 'AS2', org)
    try {
      op.args.section = section
      const c = cred
      await op.sign(c)
      const res = await op.post()
      for(const obj of res.lst) {
        const creds = obj.creds
        delete obj.creds
        const a = (await Registry.compile('AS2', 'Auteur', org, obj) as unknown) as AS2$Auteur
        a.creds = new Map()
        for(const credId in creds)
          a.creds.set(credId, new AS2$EmbedCred(credId, creds[credId], 'Auteur', a._pk))
        lst.push(a)
      }
      return lst
    } catch (e) {
      await op.ko(e)
      return []
    }
  }

}
if (!exc) { n++; exc = Registry.register(AS2$Auteur, d.AS2$Auteur) }

/*********************************************************************************/
export class AS2$Subs extends $Subs {
}
if (!exc) { n++; exc = Registry.register(AS2$Subs, d.AS2$Subs) }

/*********************************************************************************/
export class AS2$SubsGenerator extends $SubsGenerator {

  processPerimeters (lp: $Perimeter[]) {
    this.subs.setTitle('Test auteur')
    for(const p of lp)
      if (p.docCl === 'Auteur') {
        if (this.roles.has('AS2_auteurs')) {
          const def = p.defs[0]
          if (def) { // en fait toujours
            const cred = this.credOf('Auteur', def.pk || '')
            const nom = cred ? cred.name || '' : ''
            this.subs.setDef(def, nom ? 'Salut ' + nom : '')
          }
        }
      }
  }
}
if (!exc) { n++; exc = Registry.register(AS2$SubsGenerator, d.AS2$SubsGenerator) }


export type PubObj = {
  v?: number, pubid: string; autid: string; sujets: string[]; resume: string; volume: number;
}
/********************************************************************************
Publication:
- Clés _identifiantes et de synchronisation_
  - pk: [id]
  - auteur: autid
  - sujets: [sujets]
- Index _de filtrage_
  - volume: volume, entier
*/
export class AS2$Publication extends $Document {
  async compile () {}

  pubid: string = '' // générée aléatoirement
  sujets: string[] = [] // liste des sujets traités par la publication
  autid: string = '' // ID de l'auteur
  resume: string = '' // court de résumé de la publication
  volume: number = 0 // volume total des fichiers attachés

  fillObj (obj: PubObj) : PubObj {
    obj.v = this.v
    obj.pubid = this.pubid
    obj.autid = this.autid
    obj.sujets = [...this.sujets]
    obj.resume = this.resume
    obj.volume = this.volume
    return obj
  }

  eqObj (t: PubObj) : boolean {
    return t.volume === this.volume && t.resume === this.resume && eqNumberA(t.sujets, this.sujets)
  }

  /*
  undoObj (obj: PubObj) {
    if (eqNumberA(obj.sujets, this.sujets)) obj.sujets = [...this.sujets]
    if (obj.resume !== this.resume) obj.resume = this.resume
    if (obj.volume !== this.volume) obj.volume = this.volume
  }
  */

  async maj (org: string, cred: $Credential) {
    // @ts-expect-error
    await AS2$Publication.set(org, cred, this.fillObj({}))
  }

  static async set (org: string, cred: $Credential, obj: PubObj) {
    const op = new Operation('SetPublication', 'AS2', org)
    op.args.pubObj = obj
    await op.sign(cred)
    await op.post()
  }

  static async del (org: string, cred: $Credential, autid: string, pubid: string) {
    const op = new Operation('DelPublication', 'AS2', org)
    op.args.autid = autid
    op.args.pubid = pubid
    await op.sign(cred)
    await op.post()
  }
}
if (!exc) { n++; exc = Registry.register(AS2$Publication, d.AS2$Publication) }

export const AS2report = () : AppExc | undefined => {
  if (!exc)
    console.log(`AS2loading: ${n} documents, ${nf} forms`)
  else {
    console.log(`AS2loading FAILED: ${exc.toString()}`)
    return exc
  }
}
