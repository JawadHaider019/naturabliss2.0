
const Title = ({ text1, text2, as: Tag = 'h2' }) => {
  return (
    <div className="mb-2 inline-flex items-center gap-2">
      <Tag className="prata-regular text-2xl sm:text-3xl text-[#17220E] tracking-tight">
        {text1} <span className="text-[#587a3b]">{text2}</span>
      </Tag>
    </div>
  )
}

export default Title
