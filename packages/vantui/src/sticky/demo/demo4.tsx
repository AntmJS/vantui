import { Sticky, Button } from '@antmjs/vantui'

export default function Demo() {
  return (
    <Sticky position="bottom" offsetBottom={24}>
      <Button type="primary" style="margin-left: 15px">
        吸底距离
      </Button>
    </Sticky>
  )
}
