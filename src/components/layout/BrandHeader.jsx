import logo from '../../assets/brand/daike-logo.jpg'

export default () => (
  <header className="brand-header text-center py-3 mb-4">
    <img className="brand-logo" src={logo} alt="ДЖЕНЕРАЛ БРОКЕР КЛУБ ООД, ЗАСТРАХОВАЙТЕ С ДАЙКЕ"/>
    <hr className="brand-sep"/>
    <h1 className="calc-badge">
      <span className="calc-badge__title">Каското</span>
      <span className="calc-badge__ribbon">без завишение</span>
    </h1>
  </header>
)
