# CraftGenie Page Flow

## Entry
Language (initial) -> Welcome (with language)

## Seller Onboarding
Welcome -> Auth (register/login)
Auth -> Home
ProfileSetup -> Home (replace)

## Seller Main
Home -> Snap (start listing)
Home -> MyProducts
Home -> Marketplace
Home -> Profile
Home -> Language

## Listing Flow
Snap -> Speak (photo captured)
Speak -> Price (audio recorded)
Price -> Review
Review -> Publish
Review -> Home (after success)
Publish -> (back)

## Buyer Flow
Marketplace -> ProductDetail
ProductDetail -> BuyerAuth (if not logged in)
ProductDetail -> Checkout (if logged in)
BuyerAuth -> Checkout (replace, if created)
BuyerAuth -> Marketplace (replace, if not created)
ShoppingCart -> BuyerAuth
ShoppingCart -> Checkout
ShoppingCart -> Marketplace
Checkout -> OrdersTracking
Checkout -> Marketplace
OrdersTracking -> Marketplace

## Profile & Settings
Profile -> Welcome (logout)
Profile -> Language
Profile -> Marketplace (preview)
MyProducts -> Home
MyProducts -> Profile

## Preview (dev only)
ScreenPreview -> any screen (navigate)