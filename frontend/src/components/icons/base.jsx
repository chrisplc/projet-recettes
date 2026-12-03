/** Une icône Nucleo micro bold : grille 20 px, 20 px par défaut, couleur du texte. Décorative sauf aria-label donné. */
export function icon(name, body) {
  // strokeWidth retiré : chaque trait porte son épaisseur, celle du dessin Nucleo.
  const C = ({ size = 20, ...rest }) => {
    const { strokeWidth, ...props } = rest;
    void strokeWidth;
    return (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" width={size} height={size} fill="none" aria-hidden={props["aria-label"] ? undefined : true} focusable="false" {...props}>
        {body}
      </svg>
    );
  };
  C.displayName = name;
  C.isIcon = true;
  return C;
}
