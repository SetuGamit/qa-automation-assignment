import { test, expect } from '../../src/fixtures/ui.fixtures';
import { SAUCEDEMO_PRODUCTS } from '../../src/data/saucedemo.data';

test.describe('Shopping Cart', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
    await expect(inventoryPage.pageTitle).toHaveText('Products');
  });

  test(
    'adds multiple products and verifies cart count and contents',
    { tag: ['@smoke', '@regression'] },
    async ({ inventoryPage, cartPage }) => {
      const first = SAUCEDEMO_PRODUCTS.backpack;
      const second = SAUCEDEMO_PRODUCTS.bikeLight;

      await inventoryPage.addProductToCart(first.name);
      await expect(inventoryPage.cartBadge).toHaveText('1');

      await inventoryPage.addProductToCart(second.name);
      await expect(inventoryPage.cartBadge).toHaveText('2');

      await inventoryPage.openCart();
      await expect(cartPage.pageTitle).toHaveText('Your Cart');
      await expect(cartPage.cartItems).toHaveCount(2);

      expect(await cartPage.getCartItemNames()).toEqual([first.name, second.name]);
      expect(await cartPage.getCartItemPrices()).toEqual([first.price, second.price]);
    },
  );

  test(
    'removes products from inventory and from cart',
    { tag: '@regression' },
    async ({ inventoryPage, cartPage }) => {
      const first = SAUCEDEMO_PRODUCTS.backpack;
      const second = SAUCEDEMO_PRODUCTS.boltTShirt;

      await inventoryPage.addProductToCart(first.name);
      await inventoryPage.addProductToCart(second.name);
      await expect(inventoryPage.cartBadge).toHaveText('2');

      await inventoryPage.removeProductFromCart(first.name);
      await expect(inventoryPage.cartBadge).toHaveText('1');
      await expect(
        inventoryPage.getProductCard(first.name).getByRole('button', { name: 'Add to cart' }),
      ).toBeVisible();

      await inventoryPage.openCart();
      await expect(cartPage.cartItems).toHaveCount(1);
      await expect(cartPage.cartItemNames).toHaveText([second.name]);

      await cartPage.removeProduct(second.name);
      await expect(cartPage.cartItems).toHaveCount(0);
      await expect(cartPage.cartBadge).toBeHidden();
    },
  );

  test(
    'persists cart items and badge count after page reload',
    { tag: '@regression' },
    async ({ inventoryPage, cartPage }) => {
      const product = SAUCEDEMO_PRODUCTS.fleeceJacket;

      await inventoryPage.addProductToCart(product.name);
      await expect(inventoryPage.cartBadge).toHaveText('1');

      await inventoryPage.reload();
      await expect(inventoryPage.cartBadge).toHaveText('1');
      await expect(
        inventoryPage.getProductCard(product.name).getByRole('button', { name: 'Remove' }),
      ).toBeVisible();

      await inventoryPage.openCart();
      await expect(cartPage.cartItems).toHaveCount(1);

      await cartPage.reload();
      await expect(cartPage.cartBadge).toHaveText('1');
      await expect(cartPage.cartItems).toHaveCount(1);
      expect(await cartPage.getCartItemNames()).toEqual([product.name]);
    },
  );
});
