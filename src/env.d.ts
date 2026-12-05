declare namespace App {
  interface Locals {
    /** The breadcrumb trail, set by the Base layout and printed by the page banner. */
    crumbs?: { label: string; href?: string }[];
  }
}
