/**
 * The OP transition's boot decision (案P, Issue #238), rendered
 * by the server so it runs before first paint — the same pattern
 * as the layout's theme boot script. It must NOT be a client
 * component: a <script> rendered from a client component is
 * re-inserted by React on hydration, which both re-runs the
 * decision (flipping a first visit's full OP into the short cut)
 * and fails hydration outright (React error #418), making React
 * discard and rebuild the server DOM — the "element is not
 * attached" failures the first E2E run hit on scroll actions.
 *
 * The decision: reduced motion never arms the OP; a first visit
 * in the session arms the full cut, a revisit the short cut
 * (sessionStorage `ivmzOpSeen`, set as the OP arms so the mode
 * is fixed even if the tab closes mid-play). Re-entry is guarded
 * — if the OP is already armed, a second execution changes
 * nothing.
 */
export function OpBootScript() {
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `(() => {
  try {
    document.documentElement.dataset.opBoot = '1';
    if (document.documentElement.classList.contains('op-active')) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var seen = sessionStorage.getItem('ivmzOpSeen') === '1';
    document.documentElement.classList.add('op-active', seen ? 'op-short' : 'op-full', 'op-lock');
    sessionStorage.setItem('ivmzOpSeen', '1');
  } catch (_) {}
})();`,
      }}
    />
  )
}
