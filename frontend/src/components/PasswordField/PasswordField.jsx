import PropTypes from "prop-types";
import { useId, useState } from "react";
import "../FormField/FormField.css";
import "./PasswordField.css";

// A FormField for passwords, with a button that shows the typed characters so typos can be caught.
export default function PasswordField({ label, hint, ...inputProperties }) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const inputId = useId();
  const hintId = `${inputId}-hint`;
  const toggleLabel = isPasswordVisible ? "Hide" : "Show";
  return (
    <div className="form-field">
      <label className="form-field-label" htmlFor={inputId}>
        {label}
      </label>
      <div className="password-field-control">
        <input
          id={inputId}
          className="form-field-input password-field-input"
          aria-describedby={hint ? hintId : undefined}
          {...inputProperties}
          type={isPasswordVisible ? "text" : "password"}
        />
        <button
          type="button"
          className="password-field-toggle"
          aria-label={`${toggleLabel} ${label.toLowerCase()}`}
          aria-controls={inputId}
          onClick={() => setIsPasswordVisible((isVisible) => !isVisible)}
        >
          {toggleLabel}
        </button>
      </div>
      {hint && (
        <p id={hintId} className="form-field-hint">
          {hint}
        </p>
      )}
    </div>
  );
}

PasswordField.propTypes = {
  label: PropTypes.string.isRequired,
  hint: PropTypes.string,
};
