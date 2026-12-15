import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { X, ScanLine, Keyboard, Camera } from 'lucide-react';

interface ScannerModalProps {
  onDetected: (barcode: string) => void;
  onClose: () => void;
}

export const ScannerModal: React.FC<ScannerModalProps> = ({ onDetected, onClose }) => {
  const [manualCode, setManualCode] = useState('');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(true);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const handledRef = useRef(false);

  useEffect(() => {
    let isMounted = true;
    const elementId = 'qr-reader-region';

    const startCamera = async () => {
      try {
        await new Promise((r) => setTimeout(r, 250));
        if (!isMounted) return;

        const html5QrCode = new Html5Qrcode(elementId, {
          formatsToSupport: [
            Html5QrcodeSupportedFormats.EAN_13,
            Html5QrcodeSupportedFormats.EAN_8,
            Html5QrcodeSupportedFormats.UPC_A,
            Html5QrcodeSupportedFormats.UPC_E,
            Html5QrcodeSupportedFormats.CODE_128,
          ],
          verbose: false,
        });
        scannerRef.current = html5QrCode;

        const config = {
          fps: 15,
          qrbox: { width: 270, height: 150 },
          aspectRatio: 1.5,
          experimentalFeatures: {
            useBarCodeDetectorIfSupported: true,
          },
        };

        const onSuccess = (decodedText: string) => {
          if (handledRef.current) return;
          handledRef.current = true;
          if (navigator.vibrate) {
            navigator.vibrate(80);
          }
          html5QrCode
            .stop()
            .catch(() => {})
            .finally(() => {
              if (isMounted) onDetected(decodedText.trim());
            });
        };

        try {
          await html5QrCode.start(
            { facingMode: 'environment' },
            config,
            onSuccess,
            () => {}
          );
        } catch {
          const cameras = await Html5Qrcode.getCameras();
          if (cameras && cameras.length > 0) {
            const backCam =
              cameras.find((c) => /back|rear|environment|задн/i.test(c.label)) ||
              cameras[cameras.length - 1];
            await html5QrCode.start(backCam.id, config, onSuccess, () => {});
          } else {
            throw new Error('no_camera');
          }
        }

        if (isMounted) {
          setIsStarting(false);
        }
      } catch {
        if (isMounted) {
          setIsStarting(false);
          setCameraError(
            'Не удалось включить камеру. Если ты открыл сайт в Частном доступе Safari или с экрана «Домой», разреши доступ к камере в Настройках iPhone → Safari → Камера, либо введи цифры штрихкода ниже.'
          );
        }
      }
    };

    startCamera();

    return () => {
      isMounted = false;
      if (scannerRef.current) {
        scannerRef.current
          .stop()
          .then(() => scannerRef.current?.clear())
          .catch(() => {});
      }
    };
  }, [onDetected]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = manualCode.replace(/\D/g, '');
    if (cleaned.length >= 6) {
      onDetected(cleaned);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-wrap">
            <ScanLine size={20} className="accent-icon" />
            <h3>Сканер штрихкода</h3>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Закрыть">
            <X size={20} />
          </button>
        </div>

        <div className="scanner-box">
          {isStarting && !cameraError && (
            <div className="scanner-status">
              <Camera size={22} style={{ marginBottom: 6, color: 'var(--accent)' }} />
              <div>Запуск камеры iPhone...</div>
            </div>
          )}
          {cameraError ? (
            <div className="scanner-error">{cameraError}</div>
          ) : (
            <div id="qr-reader-region" className="qr-viewport" />
          )}
          {!cameraError && !isStarting && (
            <p className="scanner-hint">
              Держи штрихкод в 15–20 см от камеры, чтобы фокус поймал полоски
            </p>
          )}
        </div>

        <form onSubmit={handleManualSubmit} className="manual-barcode-form">
          <label className="input-label">
            <Keyboard size={15} />
            <span>Или введи цифры под штрихкодом:</span>
          </label>
          <div className="barcode-input-row">
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="Например: 4607025392408"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              className="text-input"
            />
            <button
              type="submit"
              className="primary-btn compact-btn"
              disabled={manualCode.replace(/\D/g, '').length < 6}
            >
              Найти
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
