// Copyright (c) 2026 Jordan Chai.
import React from "react";
import styles from "./AuthorCredit.module.css";

export function AuthorCredit() {
  return (
    <a className={styles.credit} href="https://jordanchaibuilds.com/">
      <svg width="18" height="18" viewBox="0 0 48 48" fill="currentColor" aria-hidden="true" focusable="false">
        <path d="M2 13 24 1l22 12-22 12zM15 24l7 4v19L2 36V25l7 4v5l6 3zM26 28l20-11v7l-13 7v6l13-7v6L26 47z" />
      </svg>
      <span>Built by Jordan Chai</span>
    </a>
  );
}
