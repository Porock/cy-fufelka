describe('User Profile E2E Tests', () => {
  const userCredentials = {
    email: 'boneyo5658@nrlord.com',
    password: 'Zxcvbn1029'
  }

  // Генерация тестовых данных
  const generateTestData = () => {
    const timestamp = Date.now()
    return {
      email: `testuser${timestamp}@example.com`,
      password: `Password${timestamp}`
    }
  }

  beforeEach(() => {
    cy.clearCookies()
    cy.clearLocalStorage()
    
    // Логин перед каждым тестом
    cy.visit('/sign-in')
    cy.get('input[data-cy="text"]').type(userCredentials.email)
    cy.get('input[data-cy="password"]').type(userCredentials.password)
    
    // Перехват и проверка авторизации
    cy.intercept('POST', '**/api/auth/login/').as('authRequest')
    cy.contains('Log in').click()
    cy.wait('@authRequest').its('response.statusCode').should('eq', 200)
    
    // Проверка успешного входа
    cy.url().should('include', '/dashboard/home')
    cy.get('body').should('not.contain', 'Sign In')
    cy.get('body').should('not.contain', 'Login')
  })

  // Тест-кейс 1: Проверка успешного входа и элементов дашборда
  it('1. Проверка успешного входа и элементов дашборда', () => {
    // Проверка элементов интерфейса после логина
    cy.get('body').then(($body) => {
      const userAvatar = $body.find('img[alt="Avatar"]').filter(':visible')
      const userId = $body.find('[data-cy="user-id"]').filter(':visible')
      const dashboard = $body.find('.gamesWrapper').filter(':visible')
      const wallet = $body.find('img[alt="wallet"]').filter(':visible')
      
      // Дополнительные проверки элементов
      if (userAvatar.length > 0) {
        cy.wrap(userAvatar).should('be.visible')
      }
      if (userId.length > 0) {
        cy.wrap(userId).should('be.visible')
      }
    })
  })

  // Тест-кейс 2: Проверка сохранения сессии
  it('2. Проверка сохранения сессии после перезагрузки', () => {
    // Перезагрузка и проверка сессии
    cy.reload()
    cy.url().should('include', '/dashboard/home')
    
    // Проверка элементов после перезагрузки
    cy.get('body').then(($body) => {
      const userAvatar = $body.find('img[alt="Avatar"]').filter(':visible')
      const userId = $body.find('[data-cy="user-id"]').filter(':visible')
      const dashboard = $body.find('.gamesWrapper').filter(':visible')
      const wallet = $body.find('img[alt="wallet"]').filter(':visible')
      
      // Проверка что пользователь остался авторизованным
      cy.get('body').should('not.contain', 'Sign In')
      cy.get('body').should('not.contain', 'Login')
    })
  })

  // Тест-кейс 3: Переход в профиль и проверка данных
  it('3. Переход в профиль и проверка загрузки данных', () => {
    // Переход в настройки профиля
    cy.get('img[alt="Avatar"]').click({ force: true })
    cy.url().should('include', '/dashboard/settings')
    cy.get('img[alt="avatar"]') // находим аватар
        .parent() // переходим к родительскому div
        .siblings('svg') // ищем соседний SVG
        .click({ force: true })// взял через div c img, тк нет нормального атрибута
    cy.url().should('include', '/dashboard/settings/edit-profile')

    // Проверка загрузки данных профиля
    cy.get('img[alt="avatar"]').should('be.visible')
    cy.get('img[alt="avatar"]').should('have.attr', 'src').and('not.be.empty')
  })

  // Тест-кейс 4: Смена аватарки
  it('4. Смена аватарки и проверка сохранения', () => {
    // Переход в профиль
    cy.get('img[alt="Avatar"]').click({ force: true })
    cy.url().should('include', '/dashboard/settings')
    cy.get('img[alt="avatar"]') // находим аватар
        .parent() // переходим к родительскому div
        .siblings('svg') // ищем соседний SVG
        .click({ force: true })// взял через div c img, тк нет нормального атрибута
    cy.url().should('include', '/dashboard/settings/edit-profile')

    // Сохранение исходного аватара
    let originalAvatarSrc
    cy.get('img[alt="avatar"]')
      .invoke('attr', 'src')
      .then((src) => { 
        originalAvatarSrc = src
        cy.log(`Original avatar src: ${originalAvatarSrc}`)
      })

    // Процесс смены аватарки
    cy.intercept('PUT', '/api/users/*').as('updateUserRequest')
    
    cy.contains('span', 'Edit photo').click()
    cy.get('input[accept="image/*"]')
      .selectFile('cypress/fixtures/avatar.png', { force: true })

    cy.contains('div', 'Save').click()
    cy.wait('@updateUserRequest').its('response.statusCode').should('eq', 200)

    // Проверка изменения аватара
    cy.get('img[alt="avatar"]')
      .invoke('attr', 'src')
      .should('not.eq', originalAvatarSrc)

    // Проверка сохранения после перезагрузки
    cy.reload()
    cy.get('img[alt="avatar"]')
      .should('be.visible')
      .invoke('attr', 'src')
      .should('not.eq', originalAvatarSrc)
  })
})