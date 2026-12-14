# Defect report: Product page accessibility

## Missing document language

- **Severity:** Serious
- **Steps to reproduce:** Run the exercise accessibility tests.
- **Expected:** The page declares its language for assistive technology.
- **Actual:** The `html` element had no language attribute.
- **Fix applied:** Set `lang="en"` on the `html` element.

## Privacy link contrast

- **Severity:** Serious
- **Steps to reproduce:** Run the exercise accessibility tests or inspect the
  privacy link in the footer.
- **Expected:** The link text has sufficient contrast against the footer.
- **Actual:** The default link color had insufficient contrast on dark grey.
- **Fix applied:** Set the footer link color to white.

## Add to cart button names

- **Severity:** Moderate
- **Steps to reproduce:** Open the product page and look for buttons named
  “Add to cart”, for example with an assistive technology or the course check.
- **Expected:** Both product buttons have a clear “Add to cart” action and
  identify their product.
- **Actual:** The product name appeared between “Add” and “to cart”, so the
  course check could not find either button by the expected action name.
- **Fix applied:** Changed the button text to “Add to cart” followed by the
  product name, retaining native buttons and their keyboard behavior.
