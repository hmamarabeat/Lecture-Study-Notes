import { createPortal } from 'react-dom'
import PrintSheet from './PrintSheet.jsx'

/** ورقة الطباعة تُرسم خارج محتوى الشاشة حتى تظهر وحدها عند الطباعة. */
export default function PrintSheetPortal({ pack, language }) {
  return createPortal(<PrintSheet pack={pack} language={language} />, document.body)
}
