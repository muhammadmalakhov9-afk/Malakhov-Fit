import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { X, Camera, Keyboard, Search } from 'lucide-react';

interface ScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDetected: (barcode: string) => void;
}

export const ScannerModal: React.FC<ScannerModalProps> = ({
  isOpen,
  onClose,
  onDetected,
}) => {
  const [manualCode, setManualCode] = useState('');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const isScannedRef = useRef(false);

  useEffect(() => {
    if (!isOpen) return;

    isScannedRef.current = false;
    setCameraError(null);
    setIsStarting(true);

    const elementId = 'qr-reader-container';
    let html5QrCode: Html5Qrcode | null = null;
    let mounted = true;

    const startScanner = async () => {
      try {
        await new Promise((r) => setTimeout(r, 150));
        if (!mounted) return;

        html5QrCode = new Html5Qrcode(elementId);
        scannerRef.current = html5QrCode;

        await html5QrCode.start(
          { facingMode: 'environment' },
          {
            fps: 10,
            qrbox: { width: 250, height: 140 },
            aspectRatio: 1.0,
          },
          (decodedText) => {
            if (isScannedRef.current) return;
            const digits = decodedText.replace(/\D/g, '');
            if (digits.length >= 8) {
              isScannedRef.current = true;
              if (navigator.vibrate) {
                navigator.vibrate(80);
              }
              stopScanner().finally(() => {
                onDetected(digits);
              });
            }
          },
          () => {}
        );

        if (mounted) {
          setIsStarting(false);
        }
      } catch (err) {
        if (mounted) {
          setIsStarting(false);
          setCameraError(
            'Не удалось включить камеру. Разреши доступ к камере в Safari или введи цифры штрихкода ниже.'
          );
        }
      }
    };

    const stopScanner = async () => {
      if (scannerRef.current) {
        try {
          if (scannerRef.current.isScanning) {
            await scannerRef.current.stop();
          }
          scannerRef.current.clear();
        } catch {
          // Игнорируем ошибку остановки
        }
        scannerRef.current = null;
      }
    };

    startScanner();

    return () => {
      mounted = false;
      stopScanner();
    };
  }, [isOpen, onDetected]);

  if (!isOpen) return null;

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = manualCode.replace(/\D/g, '');
    if (digits.length >= 4) {
      onDetected(digits);
      setManualCode('');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-wrap">
            <Camera size={20} className="accent-icon" />
            <h3>Сканер штрихкода</h3>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Закрыть">
            <X size={20} />
          </button>
        </div>

        <div className="scanner-box">
          <div id="qr-reader-container" className="qr-viewport" />
          {isStarting && !cameraError && (
            <div className="scanner-status">Запуск камеры iPhone...</div>
          )}
          {cameraError && (
            <div className="scanner-error">{cameraError}</div>
          )}
          {!cameraError && !isStarting && (
            <div className="scanner-hint">
              Наведи камеру на штрихкод упаковки
            </div>
          )}
        </div>

        <form onSubmit={handleManualSubmit} className="manual-barcode-form">
          <label className="input-label">
            <Keyboard size={15} />
            <span>Или введи цифры штрихкода вручную:</span>
          </label>
          <div className="barcode-input-row">
            <input
              type="tel"
              inputMode="numeric"
              placeholder="Например: 4607025392408"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              className="text-input"
            />
            <button
              type="submit"
              className="primary-btn compact-btn"
              disabled={manualCode.replace(/\D/g, '').length < 4}
            >
              <Search size={18} />
              <span>Найти</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
