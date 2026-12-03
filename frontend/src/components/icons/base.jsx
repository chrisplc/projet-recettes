// icone de base (20px), les autres icones l'utilisent
export function icon(name, body) {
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
