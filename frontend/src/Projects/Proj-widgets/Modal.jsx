import React, { useEffect, useRef } from 'react';
import { FiArrowUpRight, FiX } from 'react-icons/fi';

/** Details of a project or an achievement. Open while `item` is set. */
const Modal = ({ item, onClose, linkLabel }) => {
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!item) return undefined;
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
      if (dialog.open) dialog.close();
    };
  }, [item]);

  const hasLink = item?.Link && item.Link !== '#';

  return (
    <dialog
      ref={dialogRef}
      className="detail"
      aria-labelledby="detail-title"
      onClose={onClose}
      onClick={(event) => { if (event.target === dialogRef.current) onClose(); }}
    >
      {item && (
        <div className="panel panel-still max-h-[88dvh] overflow-y-auto" style={{ '--cut': '34px', '--fill': '#080e15', '--edge': '#3c5f72' }}>
          <div className="relative">
            <img src={item.Image} alt="" className="h-56 w-full object-cover sm:h-80" />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute left-4 top-4 grid h-11 w-11 place-items-center bg-ink/90 text-white transition-colors hover:text-core"
            >
              <FiX size={20} />
            </button>
          </div>
          <div className="p-6 pb-10 sm:p-10">
            <h2 id="detail-title" className="text-3xl sm:text-4xl">{item.name}</h2>
            {item.status && <p className="mt-2 font-head font-semibold text-sand">{item.status}</p>}
            <p className="mt-5 whitespace-pre-line text-mist">{item.description}</p>
            {hasLink && (
              <a href={item.Link} target="_blank" rel="noopener noreferrer" className="btn mt-8">
                {linkLabel} <FiArrowUpRight aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
};

export default Modal;
