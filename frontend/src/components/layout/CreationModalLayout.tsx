import {X} from "lucide-react";
import ReactDOM from 'react-dom';
import type {ModalLayoutProps} from "../../utils/GlobalTypes.ts";

export default function CreationModalLayout({isOpen, onClose, title, description, size, height, children}: ModalLayoutProps) {
    if (!isOpen) return null;

    return ReactDOM.createPortal(
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-1000" onClick={onClose}>
            <div className={`bg-surface rounded border border-muted h-2/3 flex flex-col overflow-hidden`}
                 style={{width: size, height: height}}
                 onClick={e => e.stopPropagation()}>
                <div
                    className="shrink-0 h-auto border-b border-muted font-body text-text flex justify-between items-center px-5">
                    <div className="flex-row p-2">
                        <p className={"font-head text-text text-[1.7rem]"}>{title}</p>
                        <p className="text-muted">{description}</p>
                    </div>
                    <button type="button" aria-label="Close" className="cursor-pointer" onClick={onClose}>
                        <X/>
                    </button>
                </div>
                <div className="flex-1 min-h-0 overflow-y-auto">
                    {children}
                </div>
            </div>
        </div>,
        document.body
    );
}