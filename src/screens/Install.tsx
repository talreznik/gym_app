import { PlusSquare, Share } from 'lucide-react'
import { useState } from 'react'
import { DEMO } from '../data/store'
import { isIOS, isStandalone } from '../pwa'

const KEY = 'ima-hazaka-browser-ok'

/**
 * Opened in Safari rather than from the home-screen icon: explain how to install.
 * Data in Safari and in the installed app are kept apart on iPhone, so this matters.
 */
export function InstallHint() {
  const [dismissed, setDismissed] = useState(() => sessionStorage.getItem(KEY) === '1')
  if (DEMO || dismissed || !isIOS() || isStandalone()) return null

  return (
    <div className="install" role="dialog" aria-modal="true" aria-labelledby="install-title">
      <div className="install-card">
        <img className="install-icon" src="/apple-touch-icon.png" alt="" width={72} height={72} />
        <h1 id="install-title" className="install-title">
          אמא חזקה
        </h1>
        <p className="install-lead">כדי שהאפליקציה תהיה במסך הבית ותעבוד כמו כל אפליקציה, מתקינים אותה פעם אחת:</p>
        <ol className="install-steps">
          <li>
            <span className="install-n num">1</span>
            <span>
              לוחצים על כפתור השיתוף <Share size={18} className="install-glyph" aria-label="שיתוף" />
            </span>
          </li>
          <li>
            <span className="install-n num">2</span>
            <span>
              בוחרים <b>הוספה למסך הבית</b> <PlusSquare size={18} className="install-glyph" aria-hidden="true" />
            </span>
          </li>
          <li>
            <span className="install-n num">3</span>
            <span>פותחים את “אמא חזקה” מהאייקון החדש</span>
          </li>
        </ol>
        <p className="install-note">באייפון, מה שנרשם כאן בספארי לא עובר לאפליקציה שבמסך הבית. לכן כדאי להתחיל להשתמש רק מהאייקון.</p>
        <button
          className="btn-link install-skip"
          onClick={() => {
            sessionStorage.setItem(KEY, '1')
            setDismissed(true)
          }}
        >
          להמשיך בספארי בכל זאת
        </button>
      </div>
    </div>
  )
}
