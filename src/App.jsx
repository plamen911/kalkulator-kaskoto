import { useSelector } from 'react-redux'

import CascoCard from './components/layout/CascoCard'
import Layout from './components/layout/Layout'
import Page01 from './pages/Page01'
import Page02 from './pages/Page02'
import Page03 from './pages/Page03'
import Page04 from './pages/Page04'
import Page05 from './pages/Page05'

const pages = [Page01, Page02, Page03, Page04, Page05]

export default () => {
  const step = useSelector(state => state.cart.data.step)
  const Page = pages[step - 1]

  return (
    <Layout step={step}>
      {step === 1 ? <Page/> : <CascoCard><Page/></CascoCard>}
    </Layout>
  )
}
